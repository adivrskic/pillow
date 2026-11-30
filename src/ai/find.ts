import { nearly, search, type Searchable } from '../components/command-menu/search.ts';
import type { ComponentInfo, Manifest } from '../docs/types.ts';

export { search, nearly };

export interface SearchEntry extends Searchable {
  id: string;
  kind: 'component' | 'example' | 'prop' | 'guide';
  path: string;
  detail: string;
}

/** Every page, example and prop as something that can be searched. */
export function searchEntries(manifest: Manifest): SearchEntry[] {
  const entries: SearchEntry[] = [];
  for (const c of manifest.components) {
    entries.push({ id: c.slug, kind: 'component', title: c.name, detail: c.summary, path: `/components/${c.slug}`, keywords: [...c.keywords, c.category, ...(c.also ?? [])], text: `${c.summary} ${c.guidance.join(' ')}`, weight: 4 });
    for (const e of c.examples) {
      entries.push({ id: `${c.slug}#${e.id}`, kind: 'example', title: `${c.name}: ${e.title}`, detail: e.description, path: `/components/${c.slug}#${e.id}`, keywords: [c.name], text: e.description });
    }
    for (const p of c.props) {
      if (['className', 'style', 'children', 'disabled', 'size', 'variant', 'label'].includes(p.name)) continue;
      entries.push({ id: `${c.slug}.${p.name}`, kind: 'prop', title: `${c.name} ${p.name}`, detail: p.description, path: `/components/${c.slug}#props`, keywords: [p.name], text: p.description, weight: -4 });
    }
  }
  return entries;
}

/** A component by its name, slug or one of its other names, with a typo forgiven. */
export function findComponent(manifest: Manifest, query: string): ComponentInfo | undefined {
  const flat = query.toLowerCase().replace(/[^a-z0-9]/g, '');
  const name = (c: ComponentInfo) => c.name.toLowerCase();
  return (
    manifest.components.find((c) => name(c) === flat) ??
    manifest.components.find((c) => c.also?.some((a) => a.toLowerCase() === flat)) ??
    manifest.components.find((c) => c.keywords.some((k) => k.toLowerCase().replace(/[^a-z0-9]/g, '') === flat)) ??
    manifest.components.find((c) => flat.length > 3 && nearly(name(c), flat))
  );
}
