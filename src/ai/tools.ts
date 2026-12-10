import { CONTOUR_PATTERNS, createContourSvg, randomSeed, type ContourSvgOptions } from '../contour/index.ts';
import { createTheme, readableAccent, THEME_PRESETS, type ThemeInput } from '../theme/index.ts';
import type { Manifest } from '../docs/types.ts';
import { checkUsage } from './check.ts';
import { findComponent, search, searchEntries } from './find.ts';
import { componentMarkdown, migrationMarkdown, rulesMarkdown, setupMarkdown, tokensMarkdown } from './markdown.ts';
import { ToolRefusal, answer, type Tool } from './server.ts';

const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const none = { type: 'object', properties: {}, additionalProperties: false } as const;

const str = (args: Record<string, unknown>, name: string, max: number, required = true): string => {
  const value = args[name];
  if (value === undefined && !required) return '';
  if (typeof value !== 'string' || (required && !value.trim())) throw new ToolRefusal(`${name} is required, as text.`);
  if (value.length > max) throw new ToolRefusal(`${name} is too long. The limit is ${max.toLocaleString('en-US')} characters.`);
  return value.trim();
};
// The command line checks its flags with num and color too, so both turn away the same input.
export const num = (args: Record<string, unknown>, name: string, min: number, max: number): number | undefined => {
  const value = args[name];
  if (value === undefined) return undefined;
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) throw new ToolRefusal(`${name} must be a number from ${min} to ${max}.`);
  return value;
};
export const color = (args: Record<string, unknown>, name: string): string | undefined => {
  const value = args[name];
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || !/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value.trim())) throw new ToolRefusal(`${name} must be a hex color, such as #e4ddf7.`);
  return value.trim().startsWith('#') ? value.trim() : `#${value.trim()}`;
};
const oneOf = <T extends string>(args: Record<string, unknown>, name: string, options: readonly T[]): T | undefined => {
  const value = args[name];
  if (value === undefined) return undefined;
  if (!options.includes(value as T)) throw new ToolRefusal(`${name} must be one of: ${options.join(', ')}.`);
  return value as T;
};

export const VIEW_URI = 'ui://pillow/preview.html';
const view = { ui: { resourceUri: VIEW_URI } };

export function createTools(manifest: Manifest): Tool[] {
  const entries = searchEntries(manifest);
  const categories = [...new Set(manifest.components.map((c) => c.category))];
  return [
    {
      name: 'get_started',
      title: 'Get started',
      description: 'How to install and set up Pillow UI, its theme properties, and the rules that keep neumorphic screens looking right. Read this before writing code with it for the first time.',
      inputSchema: none,
      annotations: readOnly,
      run: () => answer([`# Pillow UI ${manifest.version}`, '', setupMarkdown(manifest), rulesMarkdown(), tokensMarkdown(manifest)].join('\n')),
    },
    {
      name: 'list_components',
      title: 'List components',
      description: 'Lists every component with one sentence on what it is for. Call it when choosing which components a screen needs.',
      inputSchema: {
        type: 'object',
        properties: { category: { type: 'string', enum: categories, description: 'Only this group.' } },
        additionalProperties: false,
      },
      annotations: readOnly,
      run: (args) => {
        const category = oneOf(args, 'category', categories);
        const list = manifest.components.filter((c) => !category || c.category === category);
        const text = [...new Set(list.map((c) => c.category))]
          .map((group) => `${group}\n${list.filter((c) => c.category === group).map((c) => `- ${c.name}: ${c.summary}`).join('\n')}`)
          .join('\n\n');
        return answer(text, { components: list.map(({ name, slug, category: c, summary }) => ({ name, slug, category: c, summary })) });
      },
    },
    {
      name: 'get_component',
      title: 'Get a component',
      description: 'Everything about one component: props with types and defaults, complete examples, when to use it, keyboard and accessibility notes. Call it before using a component, rather than guessing its props.',
      inputSchema: {
        type: 'object',
        properties: { name: { type: 'string', maxLength: 60, description: 'Its name, such as Button, or what it does, such as dropdown.' } },
        required: ['name'],
        additionalProperties: false,
      },
      annotations: readOnly,
      run: (args) => {
        const name = str(args, 'name', 60);
        const found = findComponent(manifest, name);
        if (!found) {
          const near = search(entries.filter((e) => e.kind === 'component'), name, 4).map((e) => e.title);
          throw new ToolRefusal(`There is no component called that.${near.length ? ` These are close: ${near.join(', ')}.` : ' Call list_components to see them all.'}`);
        }
        return answer(componentMarkdown(found, manifest));
      },
    },
    {
      name: 'search_docs',
      title: 'Search the docs',
      description: 'Finds components, props and examples by what they are called or what they do. Forgives small typos.',
      inputSchema: {
        type: 'object',
        properties: { query: { type: 'string', maxLength: 120 }, limit: { type: 'integer', minimum: 1, maximum: 20, default: 8 } },
        required: ['query'],
        additionalProperties: false,
      },
      annotations: readOnly,
      run: (args) => {
        const found = search(entries, str(args, 'query', 120), num(args, 'limit', 1, 20) ?? 8);
        if (!found.length) return answer('Nothing matched. Try one word, or call list_components.', { results: [] });
        return answer(
          found.map((e) => `- ${e.title} (${e.kind}): ${e.detail}`).join('\n'),
          { results: found.map(({ title, kind, detail, path }) => ({ title, kind, detail, url: manifest.homepage + path })) },
        );
      },
    },
    {
      name: 'create_theme',
      title: 'Create a theme',
      description: 'Makes a theme from a base color and checks its contrast against WCAG AA. Returns CSS to paste, the derived colors and the ratios. Call it whenever colors are chosen, so unreadable ones are caught.',
      inputSchema: {
        type: 'object',
        properties: {
          preset: { type: 'string', enum: THEME_PRESETS.map((p) => p.name), description: 'A ready-made pair of colors to start from.' },
          base: { type: 'string', description: 'The surface color as hex. Pale or dark works best, since mid-tones leave no room for light or shade.' },
          accent: { type: 'string', description: 'The color of main actions as hex.' },
          light: { type: 'number', minimum: -360, maximum: 360, description: 'Where the light comes from, in degrees. 0 is above, 90 the right, -45 the top left.' },
          depth: { type: 'number', minimum: 0, maximum: 3 },
          soft: { type: 'number', minimum: 0.1, maximum: 3 },
          intensity: { type: 'number', minimum: 0, maximum: 2 },
          radius: { type: 'number', minimum: 0, maximum: 48 },
        },
        additionalProperties: false,
      },
      annotations: readOnly,
      meta: view,
      run: (args) => {
        const preset = THEME_PRESETS.find((p) => p.name === oneOf(args, 'preset', THEME_PRESETS.map((x) => x.name)));
        const input: ThemeInput = {
          base: color(args, 'base') ?? preset?.base,
          accent: color(args, 'accent') ?? preset?.accent,
          light: num(args, 'light', -360, 360),
          depth: num(args, 'depth', 0, 3),
          soft: num(args, 'soft', 0.1, 3),
          intensity: num(args, 'intensity', 0, 2),
          radius: num(args, 'radius', 0, 48),
        };
        const theme = createTheme(input);
        const failed = theme.checks.filter((c) => !c.pass);
        const better = failed.some((c) => c.id.includes('accent')) ? readableAccent(theme.input.accent, theme.input.base) : undefined;
        const text = [
          theme.pass ? 'Every contrast check passes.' : `${failed.length} of ${theme.checks.length} contrast checks fail: ${failed.map((c) => `${c.label.toLowerCase()} is ${c.ratio}:1 and needs ${c.needs}:1`).join('; ')}.`,
          ...(failed.some((c) => !c.id.includes('accent')) ? ['Move the base further from the middle, lighter or darker.'] : []),
          ...(better && better !== theme.input.accent ? [`The nearest accent that holds on this base is ${better}.`] : []),
          '',
          '```css',
          theme.css.trim(),
          '```',
          '',
          'For one area, use the component in its place:',
          '',
          '```tsx',
          `<Theme base="${theme.input.base}" accent="${theme.input.accent}">…</Theme>`,
          '```',
        ].join('\n');
        return answer(text, { kind: 'theme', input: theme.input, scheme: theme.scheme, colors: theme.colors, checks: theme.checks, pass: theme.pass, css: theme.css });
      },
    },
    {
      name: 'create_contour',
      title: 'Create a contour',
      description: 'Makes a topographic relief for a hero, a cover or a background. Returns JSX for the Contour component. Ask for format "svg" only when a standalone file is needed, since it can be long.',
      inputSchema: {
        type: 'object',
        properties: {
          pattern: { type: 'string', enum: [...CONTOUR_PATTERNS], description: 'islands and terrain are organic, ripples are rings, ridges are chevrons, dunes are bands, pebbles are spots.' },
          seed: { type: 'string', maxLength: 60, description: 'Any text. The same seed always draws the same contour. Leave it out for a random one.' },
          levels: { type: 'integer', minimum: 1, maximum: 12 },
          mode: { type: 'string', enum: ['carved', 'raised'] },
          detail: { type: 'number', minimum: 0, maximum: 1 },
          scale: { type: 'number', minimum: 0.4, maximum: 3 },
          rotate: { type: 'number', minimum: -180, maximum: 180 },
          depth: { type: 'number', minimum: 0, maximum: 3 },
          soft: { type: 'number', minimum: 0.2, maximum: 4 },
          outline: { type: 'array', minItems: 3, maxItems: 200, items: { type: 'array', minItems: 2, maxItems: 2, items: { type: 'number', minimum: 0, maximum: 1 } }, description: 'A closed outline to nest contours inside, as [x, y] points from 0 to 1. Replaces the pattern.' },
          base: { type: 'string', description: 'Surface color as hex, for the SVG.' },
          width: { type: 'integer', minimum: 100, maximum: 2400 },
          height: { type: 'integer', minimum: 100, maximum: 2400 },
          format: { type: 'string', enum: ['jsx', 'svg'], default: 'jsx' },
        },
        additionalProperties: false,
      },
      annotations: { ...readOnly, idempotentHint: false },
      meta: view,
      run: (args) => {
        const outline = args['outline'];
        if (outline !== undefined) {
          const ok = Array.isArray(outline) && outline.length >= 3 && outline.length <= 200 && outline.every((p) => Array.isArray(p) && p.length === 2 && p.every((n) => typeof n === 'number' && n >= 0 && n <= 1));
          if (!ok) throw new ToolRefusal('outline must be 3 to 200 points, each [x, y] with both from 0 to 1.');
        }
        const options: ContourSvgOptions = {
          pattern: oneOf(args, 'pattern', CONTOUR_PATTERNS) ?? 'islands',
          seed: str(args, 'seed', 60, false) || randomSeed(),
          levels: Math.round(num(args, 'levels', 1, 12) ?? 5),
          mode: oneOf(args, 'mode', ['carved', 'raised'] as const) ?? 'carved',
          ...(outline ? { outline: outline as [number, number][] } : {}),
        };
        for (const [name, lo, hi] of [['detail', 0, 1], ['scale', 0.4, 3], ['rotate', -180, 180], ['depth', 0, 3], ['soft', 0.2, 4], ['width', 100, 2400], ['height', 100, 2400]] as const) {
          const value = num(args, name, lo, hi);
          if (value !== undefined) options[name] = value;
        }
        const base = color(args, 'base');
        if (base) options.base = base;
        const structured = { kind: 'contour', options: { ...options } as Record<string, unknown> };
        if (oneOf(args, 'format', ['jsx', 'svg'] as const) === 'svg') {
          const svg = createContourSvg(options);
          return answer(`A standalone SVG, ${(svg.length / 1024).toFixed(0)} KB:\n\n\`\`\`svg\n${svg}\n\`\`\``, structured);
        }
        const props = Object.entries(options)
          .filter(([k]) => k !== 'base' && !(outline && (k === 'pattern' || k === 'seed')))
          .map(([k, v]) => (typeof v === 'string' ? `${k}="${v.replace(/"/g, '&quot;')}"` : `${k}={${JSON.stringify(v)}}`))
          .join(' ');
        return answer(`\`\`\`tsx\nimport { Contour } from '${manifest.name}';\n\n<Contour ${props}>\n  {/* content goes on top */}\n</Contour>\n\`\`\`${outline ? '' : `\n\nSeed: ${options.seed}. Keep it to draw the same contour again, or change it for another.`}`, structured);
      },
    },
    {
      name: 'check_usage',
      title: 'Check code',
      description: 'Looks through JSX or TSX for mistakes with Pillow UI: props that do not exist, values that are not allowed, required props left out, and leftovers from version 1. Call it after writing code. The code is read, never run, and is not stored.',
      inputSchema: {
        type: 'object',
        properties: { code: { type: 'string', maxLength: 60_000, description: 'The contents of one file.' } },
        required: ['code'],
        additionalProperties: false,
      },
      annotations: readOnly,
      run: (args) => {
        const code = args['code'];
        if (typeof code !== 'string' || !code.trim()) throw new ToolRefusal('code is required, as text.');
        if (code.length > 60_000) throw new ToolRefusal('code is too long. Send one file of up to 60,000 characters.');
        const { findings, used, notes } = checkUsage(code, manifest);
        const head = !used.length && !findings.length ? 'No Pillow UI components were found in that code.' : findings.length ? `${findings.length} to fix:` : `No problems found in ${used.join(', ')}.`;
        return answer([head, ...findings.map((f) => `- Line ${f.line}, ${f.component} (${f.severity}): ${f.message}`), ...(notes.length ? ['', ...notes.map((n) => `Note: ${n}`)] : [])].join('\n'), { findings, used, notes });
      },
    },
    {
      name: 'get_migration',
      title: 'Migrate from version 1',
      description: 'The table of changes from version 1 to version 2. Call it when code passes bgColor, textColor, severity or listItems, or imports Container.',
      inputSchema: none,
      annotations: readOnly,
      run: () => answer(migrationMarkdown()),
    },
  ];
}
