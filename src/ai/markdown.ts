import type { ComponentInfo, Manifest } from '../docs/types.ts';
import { MIGRATION } from './migration.ts';

const cell = (text: string) => text.replace(/\|/g, '\\|');
const trimSlash = (site: string) => site.replace(/\/+$/, '');

/** One component as a page of Markdown: everything an assistant needs to use it correctly. */
export function componentMarkdown(c: ComponentInfo, manifest: Manifest): string {
  const names = [c.name, ...(c.also ?? [])].join(', ');
  const lines = [
    `# ${c.name}`,
    '',
    c.summary,
    '',
    '```tsx',
    `import { ${names} } from '${manifest.name}';`,
    '```',
    '',
    '## When to use it',
    '',
    ...c.guidance.map((g) => `- ${g}`),
    '',
    '## Props',
    '',
    '| Prop | Type | Default | What it does |',
    '| --- | --- | --- | --- |',
    ...c.props.map((p) => `| \`${p.name}\`${p.required ? ' (required)' : ''} | \`${cell(p.type)}\` | ${p.default ? `\`${p.default}\`` : ''} | ${cell(p.description)} |`),
    '',
  ];
  if (c.inherits) lines.push(`It also accepts the attributes of \`${c.inherits}\`.`, '');
  for (const t of c.types) lines.push('```ts', t.code, '```', '');
  lines.push('## Examples', '');
  for (const e of c.examples) lines.push(`### ${e.title}`, '', ...(e.description ? [e.description, ''] : []), '```tsx', e.code.trim(), '```', '');
  if (!c.examples.length) lines.push('```tsx', c.playgroundSource.trim().replace(' {...props}', ''), '```', '');
  lines.push('## Accessibility', '', ...c.accessibility.map((a) => `- ${a}`), '');
  if (c.keyboard?.length) lines.push('| Key | What it does |', '| --- | --- |', ...c.keyboard.map(([k, d]) => `| ${k} | ${d} |`), '');
  if (c.related.length) lines.push(`Related: ${c.related.map((r) => manifest.components.find((x) => x.slug === r)?.name ?? r).join(', ')}`, '');
  return lines.join('\n');
}

export function setupMarkdown(manifest: Manifest): string {
  return [
    '## Setup',
    '',
    '```sh',
    `npm install ${manifest.name}`,
    '```',
    '',
    'Import the stylesheet once, then the components wherever you need them:',
    '',
    '```tsx',
    `import '${manifest.name}/styles.css';`,
    `import { Button, Surface } from '${manifest.name}';`,
    '```',
    '',
    'Put `class="pw-page"` on the body (or wrap the app in `<Theme>`) so the page has the same base color as the components. Soft shadows only read when the surface and the page match.',
    '',
  ].join('\n');
}

export function rulesMarkdown(): string {
  return [
    '## Rules that keep it looking right',
    '',
    '- The page and the surfaces on it share one color. Never put a raised component on a different background without wrapping that area in `<Theme base>`.',
    '- Recolor with `<Theme base accent>` or the `--pw-*` properties. Components take no color props.',
    '- One light for the whole page. Change `--pw-light` at the root, not on single components.',
    '- One level of raised surfaces. Put a pressed area inside a raised one rather than another raised one.',
    '- One solid button per view. The rest are raised or quiet.',
    '- Leave 24 to 40 pixels between raised things, so their shadows have room.',
    '- Every input has a label, and every IconButton has a `label`.',
    '- Use `render={<Link to="…" />}` for router links.',
    '',
  ].join('\n');
}

export function tokensMarkdown(manifest: Manifest): string {
  return ['## Theme properties', '', '| Property | Default | What it does |', '| --- | --- | --- |', ...manifest.tokens.map((t) => `| \`${t.name}\` | \`${t.default}\` | ${t.description} |`), ''].join('\n');
}

export function migrationMarkdown(): string {
  return [
    '# Moving from version 1 to 2',
    '',
    'Version 2 is a rewrite. Import the stylesheet once (`@adivrskic/pillow/styles.css`), since components no longer inject their own CSS, and make these changes:',
    '',
    '| Component | Version 1 | Version 2 |',
    '| --- | --- | --- |',
    ...MIGRATION.map((m) => `| ${m.component === '*' ? 'All' : m.component} | \`${cell(m.from)}\` | ${cell(m.to)} |`),
    '',
  ].join('\n');
}

/** An index for assistants, following llmstxt.org. */
export function llmsTxt(manifest: Manifest, site = manifest.homepage): string {
  const at = trimSlash(site);
  const byCategory = new Map<string, ComponentInfo[]>();
  for (const c of manifest.components) byCategory.set(c.category, [...(byCategory.get(c.category) ?? []), c]);
  return [
    '# Pillow UI',
    '',
    `> Neumorphic React components lit by a single light source. ${manifest.components.length} components, generated contours, no runtime dependencies. Version ${manifest.version}.`,
    '',
    `Install with \`npm install ${manifest.name}\` and import \`${manifest.name}/styles.css\` once. Colors and shadows come from CSS custom properties, so components take no color props.`,
    '',
    `An MCP server is at ${at}/mcp, or run it locally with \`npx -y ${manifest.name} mcp\`.`,
    '',
    '## Guides',
    '',
    `- [Getting started](${at}/docs.md): install it and set up the page`,
    `- [Theming](${at}/docs/theming.md): base, accent, light and depth`,
    `- [Contours](${at}/docs/contours.md): presets, seeds, outlines and height functions`,
    `- [Accessibility](${at}/docs/accessibility.md): contrast, keyboard and motion`,
    `- [AI tools](${at}/docs/ai.md): the MCP server, the skill and the data files`,
    `- [Migration](${at}/docs/migration.md): from version 1 to 2`,
    '',
    ...[...byCategory].flatMap(([category, list]) => [`## ${category}`, '', ...list.map((c) => `- [${c.name}](${at}/components/${c.slug}.md): ${c.summary}`), '']),
    '## Optional',
    '',
    `- [Everything in one file](${at}/llms-full.txt)`,
    `- [Component data as JSON](${at}/manifest.json)`,
    '',
  ].join('\n');
}

export function llmsFull(manifest: Manifest): string {
  return [
    '# Pillow UI',
    '',
    `Neumorphic React components lit by a single light source. Version ${manifest.version}.`,
    '',
    setupMarkdown(manifest),
    rulesMarkdown(),
    tokensMarkdown(manifest),
    ...manifest.components.map((c) => componentMarkdown(c, manifest)),
    migrationMarkdown(),
  ].join('\n');
}
