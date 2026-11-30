import type { ComponentInfo, Manifest } from '../docs/types.ts';
import { nearly } from './find.ts';
import { MIGRATION } from './migration.ts';

export interface Finding {
  line: number;
  severity: 'error' | 'warning';
  component: string;
  message: string;
}

interface Attribute {
  name: string;
  /** The text of a string literal, or undefined for an expression or a bare attribute. */
  literal?: string;
  bare: boolean;
  line: number;
}

/** Reads one opening tag from just after its name. Strings, templates and nested braces are stepped over. */
function readAttributes(code: string, from: number, lineOf: (i: number) => number): { attributes: Attribute[]; spread: boolean; children: boolean } {
  const attributes: Attribute[] = [];
  let spread = false;
  let i = from;
  const skipString = (quote: string) => {
    i++;
    while (i < code.length && code[i] !== quote) i += code[i] === '\\' ? 2 : 1;
    i++;
  };
  const skipBraces = () => {
    let depth = 0;
    do {
      const c = code[i];
      if (c === '{') depth++;
      else if (c === '}') depth--;
      else if (c === '"' || c === "'" || c === '`') {
        skipString(c);
        continue;
      }
      i++;
    } while (i < code.length && depth > 0);
  };
  while (i < code.length) {
    const c = code[i]!;
    if (/\s/.test(c)) i++;
    else if (code.startsWith('/>', i)) return { attributes, spread, children: false };
    else if (c === '>') return { attributes, spread, children: !/^\s*<\//.test(code.slice(i + 1, i + 200)) };
    else if (c === '{') {
      spread ||= /^\{\s*\.\.\./.test(code.slice(i, i + 20));
      skipBraces();
    } else if (/[A-Za-z_]/.test(c)) {
      const name = /^[\w:.-]+/.exec(code.slice(i, i + 80))![0];
      const line = lineOf(i);
      i += name.length;
      const eq = /^\s*=\s*/.exec(code.slice(i, i + 40));
      if (!eq) {
        attributes.push({ name, bare: true, line });
        continue;
      }
      i += eq[0].length;
      const start = i;
      if (code[i] === '{') {
        skipBraces();
        const inner = code.slice(start + 1, i - 1).trim();
        const literal = /^(['"`])([^'"`$]*)\1$/.exec(inner)?.[2] ?? /^(true|false|-?\d+(?:\.\d+)?)$/.exec(inner)?.[1];
        attributes.push({ name, literal, bare: false, line });
      } else if (code[i] === '"' || code[i] === "'") {
        skipString(code[i]!);
        attributes.push({ name, literal: code.slice(start + 1, i - 1), bare: false, line });
      } else i++;
    } else i++;
  }
  return { attributes, spread, children: false };
}

const DOM = new Set(
  'id key ref className style title role tabIndex hidden lang dir name value type form autoComplete autoFocus required readOnly minLength maxLength pattern inputMode spellCheck href target rel download disabled draggable slot accept multiple list htmlFor children dangerouslySetInnerHTML suppressHydrationWarning popover enterKeyHint autoCapitalize autoCorrect itemProp min max step src alt width height'.split(' '),
);
const isDom = (name: string) => DOM.has(name) || /^(aria-|data-|on[A-Z])/.test(name);

function closest(word: string, options: readonly string[]): string | undefined {
  const w = word.toLowerCase();
  return (
    options.find((o) => o.toLowerCase() === w) ??
    options.find((o) => nearly(o.toLowerCase(), w)) ??
    (w.length > 2 ? options.find((o) => o.toLowerCase().startsWith(w) || w.startsWith(o.toLowerCase())) : undefined)
  );
}

function checkElement(c: ComponentInfo, at: ReturnType<typeof readAttributes>, line: number, add: (f: Omit<Finding, 'component'>) => void) {
  const given = new Set<string>();
  for (const a of at.attributes) {
    given.add(a.name);
    const prop = c.props.find((p) => p.name === a.name);
    const moved = MIGRATION.find((m) => (m.component === c.name || m.component === '*') && m.from === a.name);
    if (moved && !(prop && moved.component !== c.name)) {
      const real = prop || (a.name === 'onChange' && c.name === 'Switch');
      if (!real) {
        add({ line: a.line, severity: 'error', message: `${a.name} is from version 1. Now: ${moved.to}` });
        continue;
      }
    }
    if (a.name === 'variant' && a.literal === 'flat' && prop?.options && !prop.options.includes('flat')) {
      add({ line: a.line, severity: 'error', message: 'variant="flat" is from version 1. Raised is the default now, so leave it out.' });
    } else if (prop?.options && a.literal !== undefined && !prop.options.includes(a.literal)) {
      const near = closest(a.literal, prop.options);
      add({ line: a.line, severity: 'error', message: `${a.name}="${a.literal}" isn't one of its values (${prop.options.join(', ')}).${near ? ` Did you mean "${near}"?` : ''}` });
    } else if (prop?.type === 'number' && a.literal !== undefined && Number.isNaN(Number(a.literal))) {
      add({ line: a.line, severity: 'error', message: `${a.name} takes a number, such as ${a.name}={${prop.default ?? prop.min ?? 1}}.` });
    } else if (!prop && !isDom(a.name)) {
      const near = closest(a.name, c.props.map((p) => p.name));
      add({ line: a.line, severity: 'warning', message: `${a.name} isn't a prop of ${c.name}.${near ? ` Did you mean ${near}?` : ''}` });
    }
  }
  if (at.spread) return;
  for (const p of c.props) {
    if (p.required && !given.has(p.name) && !(p.name === 'children' && at.children)) {
      add({ line, severity: 'error', message: `${p.name} is required${p.description ? `: ${p.description.replace(/\.$/, '').toLowerCase()}` : ''}.` });
    }
  }
}

/**
 * Looks for mistakes in code that uses the library: props that don't exist, values that aren't allowed,
 * required props left out, and anything left over from version 1. It reads text, so it needs no compiler.
 */
export function checkUsage(code: string, manifest: Manifest): { findings: Finding[]; used: string[]; notes: string[] } {
  const findings: Finding[] = [];
  const notes: string[] = [];
  const starts = [0];
  for (let i = 0; i < code.length; i++) if (code[i] === '\n') starts.push(i + 1);
  const lineOf = (i: number) => {
    let lo = 0;
    let hi = starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (starts[mid]! <= i) lo = mid;
      else hi = mid - 1;
    }
    return lo + 1;
  };
  const exported = new Set(manifest.components.flatMap((c) => [c.name, ...(c.also ?? [])]));
  const aliases = new Map<string, string>();
  const foreign = new Set<string>();
  for (const m of code.matchAll(/import\s+(type\s+)?([\w$]+\s*,?\s*)?(?:\{([^}]*)\})?\s*from\s*['"]([^'"]+)['"]/g)) {
    const names = (m[3] ?? '').split(',').map((n) => n.trim().replace(/^type\s+/, '')).filter(Boolean);
    const ours = m[4] === manifest.name;
    if (m[2]) (ours ? null : foreign.add(m[2].replace(/[\s,]/g, '')));
    for (const n of names) {
      const [original, alias = original] = n.split(/\s+as\s+/) as [string, string?];
      if (!ours) foreign.add(alias!);
      else if (exported.has(original)) aliases.set(alias!, original);
      else if (!/(Props|Option|Item|Crumb|Size|Tone|Options)$/.test(original)) {
        const moved = MIGRATION.find((r) => r.component === original && r.from === original);
        const near = closest(original, [...exported]);
        findings.push({ line: lineOf(m.index), severity: 'error', component: original, message: moved ? `${original} is from version 1. Now: ${moved.to}` : `${manifest.name} doesn't export ${original}.${near ? ` Did you mean ${near}?` : ''}` });
      }
    }
  }
  const used = new Set<string>();
  for (const m of code.matchAll(/<([A-Z][\w$]*)(?=[\s/>])/g)) {
    const local = m[1]!;
    const name = aliases.get(local) ?? (foreign.has(local) ? undefined : local);
    const component = manifest.components.find((c) => c.name === name);
    if (!component) continue;
    used.add(component.name);
    const line = lineOf(m.index);
    checkElement(component, readAttributes(code, m.index + m[0].length, lineOf), line, (f) => findings.push({ ...f, component: component.name }));
  }
  if (aliases.has('toast') && /\btoast\(/.test(code) && !/<Toaster[\s/>]/.test(code)) notes.push('toast() needs one <Toaster /> somewhere in the app. Check that there is one.');
  if (!code.includes('styles.css')) notes.push(`The app has to import '${manifest.name}/styles.css' once. It isn't in this code, so check the entry file.`);
  findings.sort((a, b) => a.line - b.line);
  return { findings, used: [...used], notes };
}
