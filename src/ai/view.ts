import { engine } from './engine.data.ts';

/**
 * The preview that assistants show beside an answer (an MCP App). One page with everything inline, since
 * it runs in a sandbox with no network. It draws the contour or theme it's handed with the same engine the
 * library uses.
 */
export function previewHtml(version: string): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pillow preview</title>
<style>
:root{color-scheme:light dark}
*{box-sizing:border-box}
body{margin:0;padding:20px;font:15px/1.5 system-ui,sans-serif;background:var(--base,#e4ddf7);color:var(--ink,#3f4660)}
figure{margin:0}
img{display:block;width:100%;border-radius:22px}
.row{display:flex;flex-wrap:wrap;gap:20px;align-items:center;margin-top:18px}
button{font:inherit;font-weight:550;color:inherit;border:0;min-height:42px;padding:6px 20px;border-radius:13px;background:var(--base);box-shadow:var(--raise);cursor:pointer}
button:active{box-shadow:var(--press)}
button:focus-visible{outline:2px solid var(--accent-ink);outline-offset:3px}
button.solid{background:var(--accent);color:var(--on-accent)}
code{font:13px/1.4 ui-monospace,monospace}
.board{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:24px}
.tile{padding:24px;border-radius:22px;min-height:92px}
.up{box-shadow:var(--raise)}.in{box-shadow:var(--press);background:var(--well)}
ul{list-style:none;margin:22px 0 0;padding:0;display:grid;gap:4px}
li{display:flex;justify-content:space-between;gap:16px;font-variant-numeric:tabular-nums}
.soft{color:var(--ink-soft)}
</style></head><body><main id="app"><p class="soft">Waiting for the result.</p></main>
<script>
${engine}
(() => {
  const app = document.getElementById('app');
  const waiting = new Map();
  let next = 1;
  const post = (m) => parent.postMessage({ jsonrpc: '2.0', ...m }, '*');
  const ask = (method, params) => new Promise((done, fail) => { const id = next++; waiting.set(id, { done, fail }); post({ id, method, params }); });
  const tell = (method, params) => post({ method, params: params || {} });
  const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const dress = (t) => {
    const a = t.input.light * Math.PI / 180, x = -Math.sin(a), y = Math.cos(a), d = t.input.depth, s = t.input.soft;
    const sh = (px, b, c, i) => (i ? 'inset ' : '') + (x * px * d).toFixed(1) + 'px ' + (y * px * d).toFixed(1) + 'px ' + (b * d * s).toFixed(1) + 'px ' + c;
    const set = (k, v) => document.documentElement.style.setProperty(k, v);
    set('--base', t.colors.base); set('--ink', t.colors.ink); set('--ink-soft', t.colors.inkSoft); set('--well', t.colors.well);
    set('--accent', t.colors.accent); set('--accent-ink', t.colors.accentInk); set('--on-accent', t.colors.onAccent);
    set('--raise', sh(7, 16, t.colors.shade) + ',' + sh(-7, 16, t.colors.shine));
    set('--press', sh(4, 9, t.colors.shade, 1) + ',' + sh(-4, 9, t.colors.shine, 1));
  };
  function showTheme(data) {
    const t = createTheme(data.input); dress(t);
    app.replaceChildren(
      el('div', { className: 'board' }, el('div', { className: 'tile up', textContent: 'Raised' }), el('div', { className: 'tile in', textContent: 'Pressed' })),
      el('div', { className: 'row' }, el('button', { className: 'solid', textContent: 'Main action' }), el('button', { textContent: 'Another action' })),
      el('ul', {}, ...t.checks.map((c) => el('li', {}, el('span', { textContent: c.label }), el('span', { className: c.pass ? 'soft' : '', textContent: c.ratio + ':1, ' + (c.pass ? 'passes' : 'needs ' + c.needs + ':1') })))));
  }
  function showContour(data) {
    const o = { width: 1200, height: 675, ...data.options };
    dress(createTheme({ base: o.base }));
    const img = el('img', { alt: 'Contour drawn from the seed ' + o.seed, src: 'data:image/svg+xml,' + encodeURIComponent(createContourSvg(o)) });
    img.onload = size;
    const again = el('button', { textContent: 'Draw another' });
    again.onclick = () => showContour({ options: { ...o, seed: randomSeed() } });
    const use = el('button', { textContent: 'Use this one' });
    use.onclick = () => ask('ui/message', { role: 'user', content: [{ type: 'text', text: 'Use the contour with the seed ' + o.seed + '.' }] }).catch(() => {});
    app.replaceChildren(el('figure', {}, img), el('div', { className: 'row' }, ...(o.outline ? [] : [again, use, el('code', { textContent: o.seed })])));
  }
  const size = () => tell('ui/notifications/size-changed', { height: Math.ceil(document.documentElement.getBoundingClientRect().height) });
  addEventListener('message', (event) => {
    const m = event.data;
    if (event.source !== parent || !m || m.jsonrpc !== '2.0') return;
    if (m.id !== undefined && !m.method) { const w = waiting.get(m.id); waiting.delete(m.id); if (w) m.error ? w.fail(m.error) : w.done(m.result); return; }
    if (m.method === 'ui/notifications/tool-result') {
      const d = m.params && m.params.structuredContent;
      if (d && d.kind === 'theme') showTheme(d); else if (d && d.kind === 'contour') showContour(d);
      else app.textContent = ((m.params && m.params.content) || []).map((c) => c.text || '').join(' ');
      size();
    } else if (m.method === 'ui/resource-teardown' && m.id !== undefined) post({ id: m.id, result: {} });
  });
  ask('ui/initialize', { appInfo: { name: 'pillow-preview', version: ${JSON.stringify(version)} }, appCapabilities: {}, protocolVersion: '2026-01-26' })
    .then(() => { tell('ui/notifications/initialized'); size(); new ResizeObserver(size).observe(document.body); })
    .catch(() => { app.textContent = 'This preview needs an assistant that supports MCP Apps.'; });
})();
</script></body></html>`;
}
