/**
 * A stateless MCP server with no dependencies. It speaks the current protocol (2026-07-28, where every
 * request carries its own version and nothing is negotiated first) and the older ones that begin with
 * `initialize`, over HTTP and over stdio.
 */

export const MODERN_VERSION = '2026-07-28';
export const LEGACY_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const ALL_VERSIONS = [MODERN_VERSION, ...LEGACY_VERSIONS];

const V = 'io.modelcontextprotocol/protocolVersion';
const CAPS = 'io.modelcontextprotocol/clientCapabilities';
const INFO = 'io.modelcontextprotocol/serverInfo';

type Json = Record<string, unknown>;
export type Args = Record<string, unknown>;

export interface ToolResult {
  content: { type: 'text'; text: string }[];
  structuredContent?: Json;
  isError?: boolean;
}
export interface Tool {
  name: string;
  title: string;
  description: string;
  inputSchema: object;
  annotations: object;
  meta?: object;
  run(args: Args): ToolResult | Promise<ToolResult>;
}
export interface Resource {
  uri: string;
  name: string;
  title: string;
  description: string;
  mimeType: string;
  meta?: object;
  read(): string;
}
export interface ResourceTemplate {
  uriTemplate: string;
  name: string;
  title: string;
  description: string;
  mimeType: string;
  /** Every value the template's one variable can have. */
  values: readonly string[];
  read(value: string): string | undefined;
}
export interface Prompt {
  name: string;
  title: string;
  description: string;
  arguments: { name: string; description: string; required: boolean }[];
  get(args: Record<string, string>): string;
}
export interface ServerOptions {
  name: string;
  title: string;
  version: string;
  websiteUrl?: string;
  instructions: string;
  tools: Tool[];
  resources: Resource[];
  templates: ResourceTemplate[];
  prompts: Prompt[];
  /** Web origins that may call it from a browser. Pages on this computer always may. */
  origins?: readonly string[];
  maxBody?: number;
}

/** A refusal the assistant should read and act on, given as the tool's answer. */
export class ToolRefusal extends Error {}

class RpcError extends Error {
  code: number;
  data: Json | undefined;
  status: number;
  constructor(code: number, message: string, data?: Json, status = 400) {
    super(message);
    this.code = code;
    this.data = data;
    this.status = status;
  }
}

export const answer = (text: string, structured?: Json): ToolResult => ({
  content: [{ type: 'text', text }],
  ...(structured ? { structuredContent: structured } : {}),
});

const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);
const failure = (id: unknown, code: number, message: string, data?: Json) => ({ jsonrpc: '2.0', id, error: { code, message, ...(data ? { data } : {}) } });

export function createServer(options: ServerOptions) {
  const { tools, resources, templates, prompts, instructions } = options;
  const info = { name: options.name, title: options.title, version: options.version, ...(options.websiteUrl ? { websiteUrl: options.websiteUrl } : {}) };
  const byName = new Map(tools.map((t) => [t.name, t]));
  const capabilities = { tools: {}, resources: {}, prompts: {}, completions: {} };
  const listedTools = tools.map(({ name, title, description, inputSchema, annotations, meta }) => ({ name, title, description, inputSchema, annotations, ...(meta ? { _meta: meta } : {}) }));
  const listedResources = resources.map(({ uri, name, title, description, mimeType, meta }) => ({ uri, name, title, description, mimeType, ...(meta ? { _meta: meta } : {}) }));
  const DAY = 86_400_000;

  const fromTemplate = (uri: string) => {
    for (const t of templates) {
      const [before, after] = t.uriTemplate.split(/\{\w+\}/) as [string, string];
      if (uri.startsWith(before) && uri.endsWith(after)) {
        const text = t.read(decodeURIComponent(uri.slice(before.length, uri.length - after.length)));
        if (text !== undefined) return { uri, mimeType: t.mimeType, text };
      }
    }
    return undefined;
  };

  async function run(method: string, params: Json, modern: boolean): Promise<Json> {
    const cached = modern ? { ttlMs: DAY, cacheScope: 'public' } : {};
    switch (method) {
      case 'tools/list':
        return { tools: listedTools, ...cached };
      case 'tools/call': {
        const tool = byName.get(String(params['name']));
        if (!tool) throw new RpcError(-32602, `Unknown tool: ${String(params['name']).slice(0, 80)}`);
        try {
          return { ...(await tool.run(isObject(params['arguments']) ? params['arguments'] : {})) };
        } catch (error) {
          if (error instanceof ToolRefusal) return { ...answer(error.message), isError: true };
          throw error;
        }
      }
      case 'resources/list':
        return { resources: listedResources, ...cached };
      case 'resources/templates/list':
        return { resourceTemplates: templates.map(({ uriTemplate, name, title, description, mimeType }) => ({ uriTemplate, name, title, description, mimeType })), ...cached };
      case 'resources/read': {
        const uri = String(params['uri'] ?? '');
        const fixed = resources.find((r) => r.uri === uri);
        const content = fixed ? { uri, mimeType: fixed.mimeType, text: fixed.read(), ...(fixed.meta ? { _meta: fixed.meta } : {}) } : fromTemplate(uri);
        if (!content) throw new RpcError(modern ? -32602 : -32002, 'Resource not found', { uri: uri.slice(0, 300) });
        return { contents: [content], ...cached };
      }
      case 'prompts/list':
        return { prompts: prompts.map(({ name, title, description, arguments: a }) => ({ name, title, description, arguments: a })), ...cached };
      case 'prompts/get': {
        const prompt = prompts.find((p) => p.name === params['name']);
        if (!prompt) throw new RpcError(-32602, `Unknown prompt: ${String(params['name']).slice(0, 80)}`);
        const given = isObject(params['arguments']) ? params['arguments'] : {};
        const args: Record<string, string> = {};
        for (const a of prompt.arguments) {
          const value = given[a.name];
          if (a.required && (typeof value !== 'string' || !value.trim())) throw new RpcError(-32602, `Missing argument: ${a.name}`);
          args[a.name] = typeof value === 'string' ? value.slice(0, 60_000) : '';
        }
        return { description: prompt.description, messages: [{ role: 'user', content: { type: 'text', text: prompt.get(args) } }] };
      }
      case 'completion/complete': {
        const ref = isObject(params['ref']) ? params['ref'] : {};
        const typed = isObject(params['argument']) ? String(params['argument']['value'] ?? '') : '';
        const values = (templates.find((t) => t.uriTemplate === ref['uri'])?.values ?? []).filter((v) => v.startsWith(typed.toLowerCase()));
        return { completion: { values: values.slice(0, 100), total: values.length, hasMore: values.length > 100 } };
      }
      default:
        throw new RpcError(-32601, `Method not found: ${method.slice(0, 80)}`, undefined, 404);
    }
  }

  /** Answers one message, or gives null when there's nothing to say. */
  async function reply(message: Json): Promise<{ body: Json; status: number; modern: boolean } | null> {
    const method = message['method'];
    if (typeof method !== 'string' || message['id'] === undefined) return null;
    const id = typeof message['id'] === 'string' || typeof message['id'] === 'number' ? message['id'] : null;
    const params = isObject(message['params']) ? message['params'] : {};
    const meta = isObject(params['_meta']) ? params['_meta'] : {};
    const spoken = meta[V];
    const modern = spoken !== undefined || method === 'server/discover';
    try {
      if (modern) {
        if (typeof spoken !== 'string') throw new RpcError(-32602, `Missing _meta["${V}"]`);
        if (spoken !== MODERN_VERSION) throw new RpcError(-32022, 'Unsupported protocol version', { supported: ALL_VERSIONS, requested: spoken.slice(0, 40) });
        if (!isObject(meta[CAPS])) throw new RpcError(-32602, `Missing _meta["${CAPS}"]`);
        const result =
          method === 'server/discover'
            ? { supportedVersions: ALL_VERSIONS, capabilities, instructions, ttlMs: DAY, cacheScope: 'public' }
            : await run(method, params, true);
        const own = isObject(result['_meta']) ? result['_meta'] : {};
        return { body: { jsonrpc: '2.0', id, result: { resultType: 'complete', ...result, _meta: { ...own, [INFO]: info } } }, status: 200, modern };
      }
      if (method === 'initialize') {
        const asked = String(params['protocolVersion'] ?? '');
        const result = { protocolVersion: LEGACY_VERSIONS.includes(asked) ? asked : LEGACY_VERSIONS[0], capabilities, serverInfo: info, instructions };
        return { body: { jsonrpc: '2.0', id, result }, status: 200, modern };
      }
      if (method === 'ping') return { body: { jsonrpc: '2.0', id, result: {} }, status: 200, modern };
      return { body: { jsonrpc: '2.0', id, result: await run(method, params, false) }, status: 200, modern };
    } catch (error) {
      if (error instanceof RpcError) return { body: failure(id, error.code, error.message, error.data), status: modern ? error.status : 200, modern };
      // What went wrong inside is for the log, never for the model.
      console.error('pillow mcp:', error);
      return { body: failure(id, -32603, 'Something went wrong on our side. Try again in a moment.'), status: modern ? 500 : 200, modern };
    }
  }

  const decodeHeader = (value: string) => {
    const encoded = /^=\?base64\?(.*)\?=$/.exec(value);
    if (!encoded) return value;
    try {
      return new TextDecoder().decode(Uint8Array.from(atob(encoded[1]!), (c) => c.charCodeAt(0)));
    } catch {
      return null;
    }
  };

  /** The address, the method and the name are repeated in headers, and have to agree with the body. */
  function headerProblem(headers: Headers, message: Json): string | undefined {
    const params = isObject(message['params']) ? message['params'] : {};
    const meta = isObject(params['_meta']) ? params['_meta'] : {};
    const expected: [string, unknown][] = [
      ['MCP-Protocol-Version', meta[V]],
      ['Mcp-Method', message['method']],
    ];
    if (message['method'] === 'tools/call' || message['method'] === 'prompts/get') expected.push(['Mcp-Name', params['name']]);
    if (message['method'] === 'resources/read') expected.push(['Mcp-Name', params['uri']]);
    for (const [name, value] of expected) {
      const raw = headers.get(name);
      if (raw === null) return `Header mismatch: ${name} is missing`;
      const given = decodeHeader(raw.trim());
      if (given === null || given !== value) return `Header mismatch: ${name} does not match the body`;
    }
    return undefined;
  }

  const allowedOrigin = (origin: string) => {
    if (options.origins?.includes(origin)) return true;
    try {
      const { hostname, protocol } = new URL(origin);
      return protocol === 'http:' && (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]');
    } catch {
      return false;
    }
  };

  /** Streamable HTTP. One POST in, one JSON answer out. */
  async function handle(request: Request): Promise<Response> {
    const origin = request.headers.get('origin');
    const cors: Record<string, string> = origin && allowedOrigin(origin)
      ? { 'access-control-allow-origin': origin, vary: 'Origin' }
      : {};
    const send = (status: number, body: unknown, headers: Record<string, string> = {}) =>
      new Response(body === null ? null : JSON.stringify(body), {
        status,
        headers: { ...(body === null ? {} : { 'content-type': 'application/json' }), 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...cors, ...headers },
      });
    const refuse = (status: number, code: number, message: string, headers = {}) => send(status, { jsonrpc: '2.0', error: { code, message } }, headers);

    if (origin && !allowedOrigin(origin)) return refuse(403, -32600, 'That origin may not call this server.');
    if (request.method === 'OPTIONS') {
      return send(204, null, { 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type, accept, mcp-protocol-version, mcp-method, mcp-name', 'access-control-max-age': '86400' });
    }
    if (request.method !== 'POST') return refuse(405, -32600, 'Send JSON-RPC messages by POST.', { allow: 'POST, OPTIONS' });
    const limit = options.maxBody ?? 262_144;
    if (Number(request.headers.get('content-length') ?? 0) > limit) return refuse(413, -32600, 'That message is too large.');
    const raw = await request.text();
    if (raw.length > limit) return refuse(413, -32600, 'That message is too large.');
    let message: unknown;
    try {
      message = JSON.parse(raw);
    } catch {
      return refuse(400, -32700, 'Parse error');
    }
    if (!isObject(message)) return refuse(400, -32600, 'Send one JSON-RPC message per request.');
    const params = isObject(message['params']) ? message['params'] : {};
    const meta = isObject(params['_meta']) ? params['_meta'] : {};
    const header = request.headers.get('mcp-protocol-version');
    const modern = meta[V] !== undefined || header === MODERN_VERSION || message['method'] === 'server/discover';
    if (!modern && header && !LEGACY_VERSIONS.includes(header)) {
      return send(400, failure(message['id'] ?? null, -32022, 'Unsupported protocol version', { supported: ALL_VERSIONS, requested: header.slice(0, 40) }));
    }
    if (modern && message['id'] !== undefined) {
      if (meta[V] === undefined) return send(400, failure(message['id'], -32602, `Missing _meta["${V}"]`));
      const problem = meta[V] === MODERN_VERSION ? headerProblem(request.headers, message) : undefined;
      if (problem) return send(400, failure(message['id'], -32020, problem));
    }
    const result = await reply(message);
    return result ? send(result.status, result.body) : send(202, null);
  }

  return { handle, reply };
}
