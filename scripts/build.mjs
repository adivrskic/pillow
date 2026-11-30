// Types and JavaScript come from tsc, file for file, so every module keeps its "use client" line and
// bundlers can drop what isn't used. CSS is joined and minified into one layered stylesheet.
import { spawnSync } from 'node:child_process';
import { gzipSync } from 'node:zlib';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { transform } from 'lightningcss';

const root = new URL('..', import.meta.url);
const path = (p) => new URL(p, root);
const node = (args) => {
  const { status } = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' });
  if (status !== 0) process.exit(status ?? 1);
};

rmSync(path('dist'), { recursive: true, force: true });
mkdirSync(path('dist'), { recursive: true });

node(['scripts/manifest.mjs']);
node(['node_modules/typescript/bin/tsc', '-p', 'tsconfig.json']);

const components = path('src/components');
const sheets = [path('src/styles/tokens.css'), path('src/styles/field.css')];
for (const dir of readdirSync(components).sort()) {
  for (const file of readdirSync(new URL(`components/${dir}/`, path('src/'))).filter((f) => f.endsWith('.css'))) {
    sheets.push(path(`src/components/${dir}/${file}`));
  }
}
const css = sheets.map((file) => readFileSync(file, 'utf8').replace(/\r\n/g, '\n')).join('\n');
// No browser targets: light-dark() and relative colors must reach the browser as written.
const minify = (source) => transform({ filename: 'styles.css', code: Buffer.from(source), minify: true }).code;
// Rules outside layers beat rules inside them, however weak. A reset such as `a { color: inherit }` would undo a
// layered Button, so the default stylesheet has no layers. layers.css is for apps whose own CSS is layered.
const unlayered = [];
let inside = false;
for (const line of css.split('\n')) {
  if (/^@layer pillow\.\w+, /.test(line)) continue;
  if (/^@layer pillow\.\w+ \{/.test(line)) inside = true;
  else if (inside && line.startsWith('}')) inside = false;
  else unlayered.push(line);
}
const code = minify(unlayered.join('\n'));
writeFileSync(path('dist/styles.css'), code);
writeFileSync(path('dist/layers.css'), minify(css));

const { llmsFull, manifest } = await import(path('dist/ai/index.js').href);
writeFileSync(path('dist/llms-full.txt'), llmsFull(manifest));

const kb = (buffer) => `${(buffer.length / 1024).toFixed(1)} KB, ${(gzipSync(buffer).length / 1024).toFixed(1)} KB gzipped`;
console.log(`styles.css  ${kb(Buffer.from(code))}`);
const js = readdirSync(path('dist/components'), { recursive: true })
  .filter((f) => f.endsWith('.js') && !f.includes('.examples.'))
  .map((f) => readFileSync(new URL(`components/${f.replaceAll('\\', '/')}`, path('dist/'))));
console.log(`components  ${kb(Buffer.concat(js))}`);
