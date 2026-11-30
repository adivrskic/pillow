import { describe, expect, it } from 'vitest';
import { createPillowMcp } from '../src/ai/mcp.ts';

const V = 'io.modelcontextprotocol/protocolVersion';
const C = 'io.modelcontextprotocol/clientCapabilities';
const mcp = createPillowMcp({ origins: ['https://pillow-ui.netlify.app'] });

const post = (body: unknown, headers: Record<string, string> = {}) =>
  mcp.handle(new Request('https://x.test/mcp', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) }));
const modern = (method: string, params: Record<string, unknown> = {}, headers: Record<string, string> = {}) =>
  post(
    { jsonrpc: '2.0', id: 1, method, params: { ...params, _meta: { [V]: '2026-07-28', [C]: {} } } },
    {
      'mcp-protocol-version': '2026-07-28',
      'mcp-method': method,
      ...(method === 'tools/call' || method === 'prompts/get' ? { 'mcp-name': String(params['name']) } : {}),
      ...(method === 'resources/read' ? { 'mcp-name': String(params['uri']) } : {}),
      ...headers,
    },
  );
const call = async (name: string, args: Record<string, unknown> = {}) => (await (await modern('tools/call', { name, arguments: args })).json()).result;

describe('protocol 2026-07-28', () => {
  it('can be discovered', async () => {
    const res = await modern('server/discover');
    expect(res.status).toBe(200);
    const { result } = await res.json();
    expect(result).toMatchObject({ resultType: 'complete', cacheScope: 'public', capabilities: { tools: {}, resources: {}, prompts: {} } });
    expect(result.supportedVersions[0]).toBe('2026-07-28');
    expect(result.ttlMs).toBeGreaterThan(0);
    expect(result._meta['io.modelcontextprotocol/serverInfo']).toMatchObject({ name: 'pillow-ui', version: '2.0.0' });
  });

  it.each(['tools/list', 'resources/list', 'resources/templates/list', 'prompts/list'])('%s says how long it may be kept', async (method) => {
    const { result } = await (await modern(method)).json();
    expect(result).toMatchObject({ resultType: 'complete', cacheScope: 'public' });
    expect(result.ttlMs).toBeGreaterThan(0);
  });

  it('refuses a version it does not know, and names those it does', async () => {
    const res = await post({ jsonrpc: '2.0', id: 4, method: 'tools/list', params: { _meta: { [V]: '1900-01-01', [C]: {} } } }, { 'mcp-protocol-version': '1900-01-01', 'mcp-method': 'tools/list' });
    expect(res.status).toBe(400);
    const { error } = await res.json();
    expect(error.code).toBe(-32022);
    expect(error.data.supported).toContain('2026-07-28');
    expect(error.data.requested).toBe('1900-01-01');
  });

  it('wants what the specification requires', async () => {
    const noCaps = await post({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: { _meta: { [V]: '2026-07-28' } } }, { 'mcp-protocol-version': '2026-07-28', 'mcp-method': 'tools/list' });
    expect([noCaps.status, (await noCaps.json()).error.code]).toEqual([400, -32602]);
    const noMeta = await post({ jsonrpc: '2.0', id: 1, method: 'tools/list' }, { 'mcp-protocol-version': '2026-07-28', 'mcp-method': 'tools/list' });
    expect([noMeta.status, (await noMeta.json()).error.code]).toEqual([400, -32602]);
  });

  it('compares the headers with the body', async () => {
    for (const headers of [{ 'mcp-method': 'prompts/list' }, { 'mcp-name': 'other' }, { 'mcp-protocol-version': '2025-11-25' }]) {
      const res = await modern('tools/call', { name: 'list_components' }, headers);
      expect([res.status, (await res.json()).error.code]).toEqual([400, -32020]);
    }
    const encoded = `=?base64?${btoa('list_components')}?=`;
    expect((await modern('tools/call', { name: 'list_components' }, { 'mcp-name': encoded })).status).toBe(200);
    expect((await modern('tools/call', { name: 'list_components' }, { 'mcp-name': '=?base64?***?=' })).status).toBe(400);
  });

  it('answers an unknown method with 404, and an unknown tool or resource with -32602', async () => {
    const unknown = await modern('tools/burn');
    expect([unknown.status, (await unknown.json()).error.code]).toEqual([404, -32601]);
    expect((await (await modern('tools/call', { name: 'nope' })).json()).error.code).toBe(-32602);
    expect((await (await modern('resources/read', { uri: 'pillow://components/nope' })).json()).error.code).toBe(-32602);
    expect((await modern('ping')).status).toBe(404);
  });
});

describe('older protocols', () => {
  it.each([['2025-11-25', '2025-11-25'], ['2024-11-05', '2024-11-05'], ['2099-01-01', '2025-11-25']])('initialize with %s settles on %s', async (asked, settled) => {
    const { result } = await (await post({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: asked, capabilities: {}, clientInfo: { name: 'c', version: '1' } } })).json();
    expect(result.protocolVersion).toBe(settled);
    expect(result.serverInfo.name).toBe('pillow-ui');
    expect(result.resultType).toBeUndefined();
  });

  it('works without any new fields', async () => {
    const list = await (await post({ jsonrpc: '2.0', id: 'a', method: 'tools/list' }, { 'mcp-protocol-version': '2025-06-18' })).json();
    expect(list.id).toBe('a');
    expect(list.result.tools.length).toBeGreaterThan(6);
    expect(list.result.ttlMs).toBeUndefined();
    expect((await (await post({ jsonrpc: '2.0', id: 2, method: 'ping' })).json()).result).toEqual({});
    expect((await (await post({ jsonrpc: '2.0', id: 3, method: 'resources/read', params: { uri: 'pillow://x' } })).json()).error.code).toBe(-32002);
  });

  it('accepts notifications without a word', async () => {
    const res = await post({ jsonrpc: '2.0', method: 'notifications/initialized' });
    expect([res.status, await res.text()]).toEqual([202, '']);
  });
});

describe('transport', () => {
  it('turns away strangers, and lets in itself and this computer', async () => {
    const from = (origin: string) => post({ jsonrpc: '2.0', id: 1, method: 'ping' }, { origin });
    expect((await from('https://evil.example')).status).toBe(403);
    expect((await from('http://localhost.evil.example')).status).toBe(403);
    expect((await from('null')).status).toBe(403);
    expect((await from('https://pillow-ui.netlify.app')).headers.get('access-control-allow-origin')).toBe('https://pillow-ui.netlify.app');
    expect((await from('http://localhost:6274')).status).toBe(200);
  });

  it('only takes one message by POST', async () => {
    expect((await mcp.handle(new Request('https://x.test/mcp'))).status).toBe(405);
    expect((await mcp.handle(new Request('https://x.test/mcp', { method: 'DELETE' }))).status).toBe(405);
    expect((await post('[]')).status).toBe(400);
    expect((await post('{nope')).status).toBe(400);
    expect((await post('"hi"')).status).toBe(400);
    expect((await post(`"${'x'.repeat(300_000)}"`)).status).toBe(413);
  });
});

describe('tools', () => {
  it('are all described, read-only and closed to extra arguments', async () => {
    const { result } = await (await modern('tools/list')).json();
    for (const tool of result.tools) {
      expect(tool.description.length, tool.name).toBeGreaterThan(40);
      expect(tool.annotations).toMatchObject({ readOnlyHint: true, destructiveHint: false, openWorldHint: false });
      expect(tool.inputSchema).toMatchObject({ type: 'object', additionalProperties: false });
    }
  });

  it('find a component by name, by another name, and say so when there is none', async () => {
    expect((await call('get_component', { name: 'Button' })).content[0].text).toContain('# Button');
    expect((await call('get_component', { name: 'modal' })).content[0].text).toContain('# Dialog');
    expect((await call('get_component', { name: 'sliider' })).content[0].text).toContain('# Slider');
    const none = await call('get_component', { name: 'quux' });
    expect(none.isError).toBe(true);
    expect(none.content[0].text).not.toContain('quux');
  });

  it('make themes and report what fails', async () => {
    const good = await call('create_theme', { base: '#efe4f6', accent: '#8a3bb8' });
    expect(good.structuredContent.pass).toBe(true);
    expect(good.content[0].text).toContain('--pw-base: #efe4f6');
    const bad = await call('create_theme', { base: '#e4ddf7', accent: '#dddddd' });
    expect(bad.content[0].text).toMatch(/nearest accent that holds on this base is #[0-9a-f]{6}/);
    expect((await call('create_theme', { base: 'red' })).isError).toBe(true);
    expect((await call('create_theme', { depth: 'x' })).isError).toBe(true);
  });

  it('make contours, with a seed to keep', async () => {
    const jsx = await call('create_contour', { pattern: 'ripples', seed: 'a"b' });
    expect(jsx.content[0].text).toContain('seed="a&quot;b"');
    expect(jsx.content[0].text.length).toBeLessThan(800);
    const svg = await call('create_contour', { format: 'svg', width: 400, height: 300 });
    expect(svg.content[0].text).toContain('<svg');
    expect((await call('create_contour', { outline: [[0, 0], [2, 2], [1, 1]] })).isError).toBe(true);
    expect((await call('create_contour', { pattern: 'nope' })).isError).toBe(true);
  });

  it('check code, up to a limit', async () => {
    expect((await call('check_usage', { code: '<Button variant="flat" />' })).structuredContent.findings).toHaveLength(1);
    expect((await call('check_usage', { code: 'x'.repeat(60_001) })).isError).toBe(true);
  });

  it('link to a preview that can be read', async () => {
    const { result } = await (await modern('tools/list')).json();
    const uri = result.tools.find((t: { name: string }) => t.name === 'create_theme')._meta.ui.resourceUri;
    const read = (await (await modern('resources/read', { uri })).json()).result.contents[0];
    expect(read.mimeType).toBe('text/html;profile=mcp-app');
    expect(read.text).toContain('ui/initialize');
  });
});

describe('resources and prompts', () => {
  it('reads what it lists', async () => {
    const { result } = await (await modern('resources/list')).json();
    for (const { uri } of result.resources) expect((await (await modern('resources/read', { uri })).json()).result.contents[0].text.length).toBeGreaterThan(200);
    expect((await (await modern('resources/read', { uri: 'pillow://components/dial' })).json()).result.contents[0].text).toContain('# Dial');
  });
  it('completes component names', async () => {
    const { result } = await (await modern('completion/complete', { ref: { type: 'ref/resource', uri: 'pillow://components/{slug}' }, argument: { name: 'slug', value: 'ac' } })).json();
    expect(result.completion.values).toEqual(['accordion']);
  });
  it('fills in prompts, and wants what they require', async () => {
    const { result } = await (await modern('prompts/get', { name: 'build_screen', arguments: { what: 'A thermostat' } })).json();
    expect(result.messages[0].content.text).toContain('A thermostat');
    expect((await (await modern('prompts/get', { name: 'build_screen' })).json()).error.code).toBe(-32602);
  });
});
