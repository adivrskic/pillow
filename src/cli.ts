#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { checkUsage } from './ai/check.ts';
import { findComponent } from './ai/find.ts';
import { manifest } from './ai/manifest.data.ts';
import { componentMarkdown } from './ai/markdown.ts';
import { createPillowMcp } from './ai/mcp.ts';
import { CONTOUR_PATTERNS, createContourSvg, randomSeed, type ContourPattern } from './contour/index.ts';
import { createTheme } from './theme/index.ts';

const HELP = `pillow ${manifest.version}

  pillow mcp                      Run the MCP server on stdin and stdout
  pillow init                     Add the MCP server and the agent skill to this project
  pillow docs [component]         Print the documentation for a component, or list them
  pillow check <files...>         Look for mistakes in code that uses Pillow UI
  pillow theme --base #efe4f6 --accent #8a3bb8 [--light -45]
                                  Print the CSS for a theme and check its contrast
  pillow contour [--pattern islands] [--seed text] [--levels 5] [--raised] [-o file.svg]
                                  Draw a contour as an SVG file
`;

async function mcp() {
  const server = createPillowMcp();
  const lines = createInterface({ input: process.stdin, crlfDelay: Infinity });
  const write = (body: unknown) => process.stdout.write(`${JSON.stringify(body)}\n`);
  for await (const line of lines) {
    if (!line.trim()) continue;
    let message: unknown;
    try {
      message = JSON.parse(line);
    } catch {
      write({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
      continue;
    }
    if (typeof message !== 'object' || message === null || Array.isArray(message)) {
      write({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Send one JSON-RPC message per line.' } });
      continue;
    }
    const answered = await server.reply(message as Record<string, unknown>);
    if (answered) write(answered.body);
  }
}

/** Adds what's missing and never overwrites what's there. */
function init() {
  const config = resolve('.mcp.json');
  const entry = { command: 'npx', args: ['-y', manifest.name, 'mcp'] };
  let data: { mcpServers?: Record<string, unknown> } = {};
  if (existsSync(config)) {
    try {
      data = JSON.parse(readFileSync(config, 'utf8')) as typeof data;
    } catch {
      console.error('.mcp.json isn’t valid JSON, so it was left as it is. Fix it and run this again.');
      process.exitCode = 1;
      return;
    }
  }
  if (data.mcpServers?.['pillow-ui']) console.log('.mcp.json already has the pillow-ui server.');
  else {
    writeFileSync(config, `${JSON.stringify({ ...data, mcpServers: { ...data.mcpServers, 'pillow-ui': entry } }, null, 2)}\n`);
    console.log('Added the pillow-ui server to .mcp.json.');
  }
  const skill = resolve('.claude/skills/pillow-ui/SKILL.md');
  if (existsSync(skill)) console.log('The pillow-ui skill is already there.');
  else {
    mkdirSync(dirname(skill), { recursive: true });
    writeFileSync(skill, readFileSync(fileURLToPath(new URL('../skills/pillow-ui/SKILL.md', import.meta.url))));
    console.log('Added the skill at .claude/skills/pillow-ui/SKILL.md.');
  }
}

function docs(name?: string) {
  if (!name) {
    for (const c of manifest.components) console.log(`${c.name.padEnd(18)} ${c.summary}`);
    return;
  }
  const found = findComponent(manifest, name);
  if (!found) {
    console.error(`There is no component called ${name}. Run "pillow docs" to see them all.`);
    process.exitCode = 1;
    return;
  }
  console.log(componentMarkdown(found, manifest));
}

function check(files: string[]) {
  if (!files.length) {
    console.error('Name at least one file to check.');
    process.exitCode = 2;
    return;
  }
  let total = 0;
  for (const file of files) {
    if (!existsSync(file)) {
      console.error(`${file} doesn’t exist.`);
      process.exitCode = 2;
      continue;
    }
    for (const f of checkUsage(readFileSync(file, 'utf8'), manifest).findings) {
      total++;
      console.log(`${file}:${f.line}  ${f.severity}  ${f.component}: ${f.message}`);
    }
  }
  console.log(total ? `${total} to fix.` : 'No problems found.');
  if (total) process.exitCode = 1;
}

const [command, ...rest] = process.argv.slice(2);
const options = () =>
  parseArgs({
    args: rest,
    allowPositionals: true,
    options: { base: { type: 'string' }, accent: { type: 'string' }, light: { type: 'string' }, pattern: { type: 'string' }, seed: { type: 'string' }, levels: { type: 'string' }, raised: { type: 'boolean' }, out: { type: 'string', short: 'o' } },
  }).values;

try {
  switch (command) {
    case 'mcp':
      await mcp();
      break;
    case 'init':
      init();
      break;
    case 'docs':
      docs(rest[0]);
      break;
    case 'check':
      check(rest);
      break;
    case 'theme': {
      const o = options();
      const theme = createTheme({ base: o.base, accent: o.accent, light: o.light === undefined ? undefined : Number(o.light) });
      console.log(theme.css);
      for (const c of theme.checks) console.log(`${c.pass ? 'passes' : 'FAILS '}  ${c.label}: ${c.ratio}:1, needs ${c.needs}:1`);
      if (!theme.pass) process.exitCode = 1;
      break;
    }
    case 'contour': {
      const o = options();
      const pattern = (o.pattern ?? 'islands') as ContourPattern;
      if (!CONTOUR_PATTERNS.includes(pattern)) throw new Error(`--pattern must be one of ${CONTOUR_PATTERNS.join(', ')}.`);
      const seed = o.seed ?? randomSeed();
      const svg = createContourSvg({ pattern, seed, levels: Number(o.levels ?? 5), mode: o.raised ? 'raised' : 'carved', base: o.base, light: o.light === undefined ? undefined : Number(o.light) });
      if (o.out) {
        writeFileSync(o.out, svg);
        console.log(`${o.out}, seed ${seed}`);
      } else console.log(svg);
      break;
    }
    default:
      console.log(HELP);
      if (command && command !== 'help' && command !== '--help' && command !== '-h') process.exitCode = 2;
  }
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 2;
}
