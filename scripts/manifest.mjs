// Reads the components' own TypeScript and writes manifest.json, the one description of the library that
// the docs site, search, llms.txt, the command line and the MCP server all share.
import ts from 'typescript';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { notes, SITE } from '../src/docs/notes.ts';

const root = new URL('..', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8').replace(/\r\n/g, '\n');
const parse = (p) => ts.createSourceFile(p, read(p), ts.ScriptTarget.Latest, true, p.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
const pkg = JSON.parse(read('package.json'));
const problems = [];

const sizeTypes = { Size: ['sm', 'md', 'lg'], Tone: ['neutral', 'accent', 'success', 'warning', 'danger', 'info'], Scheme: ['light', 'dark'], Side: ['top', 'bottom', 'left', 'right'], Align: ['start', 'center', 'end'], ContourPattern: ['terrain', 'islands', 'ripples', 'ridges', 'dunes', 'pebbles'] };

const doc = (node) => {
  const block = ts.getJSDocCommentsAndTags(node).find(ts.isJSDoc);
  const text = block ? (typeof block.comment === 'string' ? block.comment : ts.getTextOfJSDocComment(block.comment)) : '';
  const tags = Object.fromEntries((block?.tags ?? []).map((t) => [t.tagName.text, (ts.getTextOfJSDocComment(t.comment) ?? '').trim()]));
  return { text: (text ?? '').replace(/\s*\n\s*/g, ' ').trim(), tags };
};
const prettyType = (text) => text.replace(/\s*\n\s*/g, ' ').replace(/^\| /, '');

function propOf(member, source) {
  const { text, tags } = doc(member);
  const raw = prettyType(member.type.getText(source));
  let options;
  if (sizeTypes[raw]) options = sizeTypes[raw];
  else if (ts.isUnionTypeNode(member.type) && member.type.types.every((t) => ts.isLiteralTypeNode(t))) options = member.type.types.map((t) => t.getText(source).replace(/^'|'$/g, ''));
  const numeric = raw === 'number';
  const control =
    tags.control ??
    (options ? 'select' : raw === 'boolean' ? 'boolean' : numeric ? 'number' : raw === 'string' || raw === 'ReactNode' || raw === 'string | number' ? 'text' : 'none');
  return {
    name: member.name.getText(source),
    type: options ? options.map((o) => (/^\d+$/.test(o) ? o : `'${o}'`)).join(' | ') : raw,
    description: text,
    required: !member.questionToken,
    ...(tags.default !== undefined ? { default: tags.default } : {}),
    control,
    ...(options ? { options } : {}),
    ...(tags.min !== undefined ? { min: Number(tags.min) } : {}),
    ...(tags.max !== undefined ? { max: Number(tags.max) } : {}),
    ...(tags.step !== undefined ? { step: Number(tags.step) } : {}),
  };
}

const fallbackText = {
  size: 'How big it is.', tone: 'What it means.', variant: 'How it looks.', disabled: 'Can’t be used, and says so.', className: 'A class for the outermost element.',
  children: 'What’s inside.', align: 'How it lines up.', side: 'Which side it opens on.', orientation: 'Which way it runs.', position: 'Which corner messages appear in.',
  min: 'The lowest value.', max: 'The highest value.', step: 'How far one step goes.', shape: 'Its outline.', kind: 'Which form to draw.',
};

const words = (id) => {
  const s = id.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  return s[0].toUpperCase() + s.slice(1);
};
const usesWord = (code, name) => new RegExp(`(^|[^\\w$.])${name}(?![\\w$])`).test(code);

function examplesOf(file) {
  const source = parse(file);
  const imports = [];
  const locals = [];
  const functions = [];
  for (const node of source.statements) {
    if (ts.isImportDeclaration(node)) {
      const from = node.moduleSpecifier.text;
      const names = (node.importClause?.namedBindings?.elements ?? []).filter((e) => !e.isTypeOnly).map((e) => e.name.text);
      const to = from === 'react' ? 'react' : from.endsWith('docs/icons.tsx') ? 'lucide-react' : from.endsWith('contour/index.ts') ? `${pkg.name}/contour` : from.endsWith('theme/index.ts') ? `${pkg.name}/theme` : pkg.name;
      imports.push({ names, to });
    } else if (ts.isFunctionDeclaration(node) && !node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) {
      locals.push({ name: node.name.text, code: node.getText(source) });
    } else if (ts.isFunctionDeclaration(node)) {
      functions.push({ name: node.name.text, ...doc(node), code: node.getText(source).replace(/^\/\*\*[\s\S]*?\*\/\s*/, ''), params: node.parameters.map((p) => p.getText(source)).join(', ') });
    } else if (ts.isVariableStatement(node)) {
      locals.push({ name: node.declarationList.declarations[0].name.getText(source), code: node.getText(source) });
    }
  }
  const complete = (code) => {
    const helpers = locals.filter((l) => usesWord(code, l.name)).map((l) => l.code);
    const body = [...helpers, code].join('\n\n');
    const lines = imports
      .map(({ names, to }) => ({ used: names.filter((n) => usesWord(body, n)).sort(), to }))
      .filter(({ used }) => used.length)
      .map(({ used, to }) => `import { ${used.join(', ')} } from '${to}';`);
    return `${lines.join('\n')}\n\n${body}\n`;
  };
  return { functions, complete };
}

const components = notes.map((note) => {
  const file = `src/components/${note.slug}/${note.name}.tsx`;
  const source = parse(file);
  const interfaces = new Map(source.statements.filter(ts.isInterfaceDeclaration).map((n) => [n.name.text, n]));
  const main = interfaces.get(`${note.name}Props`);
  if (!main) throw new Error(`${file} has no ${note.name}Props`);
  // Interfaces in the same file that it extends count as its own.
  const parents = (main.heritageClauses?.[0]?.types ?? []).flatMap((t) => [...interfaces.entries()].filter(([name]) => usesWord(t.getText(source), name)).map(([, node]) => node));
  const omitted = (main.heritageClauses?.[0]?.types ?? []).flatMap((t) => [...t.getText(source).matchAll(/'(\w+)'/g)].map((m) => m[1]));
  const own = new Set(main.members.map((m) => m.name?.getText(source)));
  const members = [...main.members, ...parents.flatMap((n) => [...n.members]).filter((m) => !omitted.includes(m.name?.getText(source)) && !own.has(m.name?.getText(source)))].filter(ts.isPropertySignature);
  const props = members.map((m) => propOf(m, source)).filter((p) => p.name !== 'className');
  for (const p of props) {
    p.description ||= fallbackText[p.name] ?? '';
    if (!p.description) problems.push(`${note.name}.${p.name} has no description`);
  }
  const inherits = main.heritageClauses?.[0]?.types.map((t) => t.getText(source)).join(' ').match(/(?:HTML\w+|(\w+)HTMLAttributes)<(HTML\w+Element|HTMLElement)>/)?.[2];
  const types = [...interfaces.entries()]
    .filter(([name]) => name !== `${note.name}Props` && props.some((p) => p.type.includes(name)))
    .map(([name, node]) => ({ name, code: node.getText(source).replace(/^\/\*\*[\s\S]*?\*\/\s*/, '').replace(/^export /, '') }));
  const { functions, complete } = examplesOf(`src/components/${note.slug}/${note.slug}.examples.tsx`);
  const playground = functions.find((f) => f.name === 'Playground');
  if (!playground) problems.push(`${note.name} has no playground`);
  for (const key of Object.keys(note.playground ?? {})) {
    if (!props.some((p) => p.name === key)) problems.push(`${note.name}'s playground sets ${key}, which isn't a documented prop`);
  }
  for (const other of note.related) if (!notes.some((n) => n.slug === other)) problems.push(`${note.name} is related to ${other}, which doesn't exist`);
  return {
    ...note,
    props,
    ...(inherits ? { inherits } : {}),
    types,
    examples: functions
      .filter((f) => f.name !== 'Playground')
      .map((f) => ({ id: f.name, title: words(f.name), description: f.text, code: complete(f.code) })),
    playgroundSource: playground ? complete(playground.code.replace(/\(props: [^)]*\)/, '()')) : '',
  };
});

const tokens = [
  ['--pw-base', '#e4ddf7', 'The surface color. Every shadow, highlight and text color is derived from it.'],
  ['--pw-accent', '#6a41d8', 'Primary actions and selected states.'],
  ['--pw-light', '-45deg', 'Where the light comes from. 0deg is above and 90deg is the right.'],
  ['--pw-depth', '1', 'How far things rise. 0 is flat and 2 is exaggerated.'],
  ['--pw-soft', '1', 'How blurred the shadows are.'],
  ['--pw-intensity', '1', 'How strongly light and shade stand out.'],
  ['--pw-radius', '16px', 'The corner radius that the others are scaled from.'],
].map(([name, value, description]) => ({ name, default: value, description }));

// The engines, as plain scripts for pages that can't import anything.
const script = (p) =>
  ts
    .transpileModule(read(p), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true } })
    .outputText.replace(/^export \{[^}]*\};?$/gm, '')
    .replace(/^export /gm, '');
const engine = `const { createContourSvg, randomSeed } = (() => {\n${script('src/contour/index.ts')}\nreturn { createContourSvg, randomSeed };\n})();\nconst { createTheme } = (() => {\n${script('src/theme/index.ts')}\nreturn { createTheme };\n})();`;
if (/<\/script/i.test(engine)) problems.push('The engine would close its own script tag');
mkdirSync(new URL('src/ai/', root), { recursive: true });
writeFileSync(new URL('src/ai/engine.data.ts', root), `// Written by scripts/manifest.mjs. Don't edit it.\nexport const engine = ${JSON.stringify(engine)};\n`);

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}

const manifest = { name: pkg.name, version: pkg.version, homepage: SITE, components, tokens };
mkdirSync(new URL('dist/', root), { recursive: true });
writeFileSync(new URL('dist/manifest.json', root), JSON.stringify(manifest, null, 1));
// The same data as a module, so nothing has to read a file or know how to import JSON.
writeFileSync(
  new URL('src/ai/manifest.data.ts', root),
  `// Written by scripts/manifest.mjs. Don't edit it.\nimport type { Manifest } from '../docs/types.ts';\n\nexport const manifest = JSON.parse(${JSON.stringify(JSON.stringify(manifest))}) as Manifest;\n`,
);
writeFileSync(
  new URL('src/examples.ts', root),
  `// Written by scripts/manifest.mjs. Don't edit it.\n${components.map((c) => `import * as ${c.name} from './components/${c.slug}/${c.slug}.examples.tsx';`).join('\n')}\n\n/** Every example, by the component's slug and then by name. */\nexport const examples: Record<string, Record<string, (props: Record<string, unknown>) => React.ReactNode>> = {\n${components.map((c) => `  '${c.slug}': ${c.name} as never,`).join('\n')}\n};\n`,
);
console.log(`manifest    ${components.length} components, ${components.reduce((n, c) => n + c.props.length, 0)} props, ${components.reduce((n, c) => n + c.examples.length, 0)} examples`);
