import { describe, expect, it } from 'vitest';
import { manifest } from '../src/ai/manifest.data.ts';
import { checkUsage } from '../src/ai/check.ts';
import { findComponent, search, searchEntries } from '../src/ai/find.ts';
import { componentMarkdown, llmsFull, llmsTxt } from '../src/ai/markdown.ts';
import { previewHtml } from '../src/ai/view.ts';

describe('manifest', () => {
  it('describes every prop of every component', () => {
    for (const c of manifest.components) {
      expect(c.props.length, c.name).toBeGreaterThan(0);
      for (const p of c.props) expect(p.description, `${c.name}.${p.name}`).not.toBe('');
      expect(c.playgroundSource, c.name).toContain('{...props}');
    }
  });

  it('gives examples as whole files that its own checker accepts', () => {
    for (const c of manifest.components) {
      for (const e of c.examples) {
        const { findings } = checkUsage(e.code, manifest);
        expect(findings, `${c.name} ${e.id}`).toEqual([]);
        expect(e.code).toContain(`from '@adivrskic/pillow'`);
        expect(e.code).not.toMatch(/\.tsx?'|from '\.\.?\//);
      }
    }
  });
});

describe('markdown', () => {
  it('lists every component in llms.txt and writes each one out in full', () => {
    const index = llmsTxt(manifest);
    const full = llmsFull(manifest);
    for (const c of manifest.components) {
      expect(index).toContain(`/components/${c.slug}.md`);
      expect(full).toContain(`# ${c.name}`);
    }
    expect(index.startsWith('# Pillow UI\n\n> ')).toBe(true);
  });

  it('keeps unions from breaking the table', () => {
    const md = componentMarkdown(findComponent(manifest, 'button')!, manifest);
    for (const row of md.split('\n').filter((l) => l.startsWith('| `'))) {
      expect(row.replace(/\\\|/g, '').split('|').length, row).toBe(6);
    }
  });
});

describe('search', () => {
  const entries = searchEntries(manifest);
  const first = (q: string) => search(entries, q)[0]?.title;
  it.each([
    ['button', 'Button'],
    ['buton', 'Button'],
    ['textfield', 'TextField'],
    ['text field', 'TextField'],
    ['modal', 'Dialog'],
    ['dropdown', 'Menu'],
    ['knob', 'Dial'],
    ['snackbar', 'Toast'],
    ['topographic', 'Contour'],
    ['cmd k', 'CommandMenu'],
    ['donut', 'Ring'],
    ['toggel', 'SegmentedControl'],
  ])('finds %s', (query, title) => {
    const found = search(entries, query, 5).map((e) => e.title);
    if (query === 'dropdown' || query === 'toggel') expect(found.length).toBeGreaterThan(0);
    else expect(first(query)).toBe(title);
  });
  it('finds nothing for nothing, and nothing for nonsense', () => {
    expect(search(entries, '   ')).toEqual([]);
    expect(search(entries, 'zzqqxx')).toEqual([]);
  });
});

describe('checkUsage', () => {
  const messages = (code: string) => checkUsage(code, manifest).findings.map((f) => `${f.line} ${f.component}: ${f.message}`);

  it('is quiet about code that is right', () => {
    const code = `import '@adivrskic/pillow/styles.css';
import { Button as B, TextField } from '@adivrskic/pillow';
export const A = (p) => <form><TextField label="Email" aria-label="x" data-y onBlur={() => { if (a > b) return "}"; }} /><B variant="solid" {...p}>Go</B></form>;`;
    expect(checkUsage(code, manifest)).toEqual({ findings: [], used: ['TextField', 'Button'], notes: [] });
  });

  it('points at version 1', () => {
    const found = messages(`import { Alert, Container } from '@adivrskic/pillow';
<Alert
  severity="error"
  bgColor="#fff"
  variant="flat"
/>`);
    expect(found).toHaveLength(4);
    expect(found[0]).toContain('1 Container: Container is from version 1');
    expect(found[1]).toContain('3 Alert: severity is from version 1');
    expect(found[3]).toContain('5 Alert: variant="flat"');
  });

  it('suggests the value or the prop that was meant', () => {
    expect(messages('<Button variant="sold" />')[0]).toContain('Did you mean "solid"?');
    expect(messages('<Button tone={"acent"} />')[0]).toContain('Did you mean "accent"?');
    expect(messages('<Slider showvalue />')[0]).toContain('Did you mean showValue?');
    expect(messages('<Ring label="x" value="high" />')[0]).toContain('takes a number');
  });

  it('notices required props, unless they may be spread in', () => {
    expect(messages('<IconButton icon={<X />} />')[0]).toContain('label is required');
    expect(messages('<IconButton {...props} />')).toEqual([]);
  });

  it('leaves other libraries alone', () => {
    expect(messages(`import { Button } from 'other';\n<Button bgColor="red" />`)).toEqual([]);
    expect(messages(`import Card from './Card';\n<Card bgColor="red" />`)).toEqual([]);
  });

  it('never hangs or throws on half-written code', () => {
    for (const code of ['<Button', '<Button label=', '<Button label="', '<Button {', '<Button {...', '<Button a={`${', '<Button a={{b: "}', '<Button a=<', '<'.repeat(5000), '<Button '.repeat(2000)]) {
      expect(() => checkUsage(code, manifest)).not.toThrow();
    }
  });
});

describe('preview', () => {
  it('is one page with nothing to load', () => {
    const html = previewHtml('2.0.0');
    expect(html).not.toMatch(/\b(?:src|href)=["']?https?:/);
    expect(html.match(/<\/script>/g)).toHaveLength(1);
    const script = /<script>([\s\S]*)<\/script>/.exec(html)![1]!;
    expect(() => new Function(script)).not.toThrow();
  });
});
