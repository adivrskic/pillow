/**
 * Ranks items against what was typed. Every word has to be found somewhere; words that start a
 * title count most, and one wrong, missing or swapped letter is forgiven in longer words.
 */
export interface Searchable {
  title: string;
  /** Other names for the same thing. */
  keywords?: readonly string[];
  /** Text to look through when nothing better matches. */
  text?: string;
  /** Breaks ties. Higher comes first. */
  weight?: number;
}

const fold = (s: string) =>
  s
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase();
const split = (s: string) => fold(s).split(/[^a-z0-9]+/).filter(Boolean);

/** Whether two words are one insertion, deletion, substitution or swap apart. */
export function nearly(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (i === a.length && i === b.length) return true;
  if (a.length === b.length) {
    if (a.slice(i + 1) === b.slice(i + 1)) return true;
    return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
  }
  const [short, long] = a.length < b.length ? [a, b] : [b, a];
  return short.slice(i) === long.slice(i + 1);
}

function scoreWord(word: string, parts: readonly string[], full: string): number {
  let best = 0;
  for (const part of parts) {
    if (part === word) best = Math.max(best, 10);
    else if (part.startsWith(word)) best = Math.max(best, 7 + word.length / part.length);
    else if (word.length > 3 && nearly(word, part)) best = Math.max(best, 4);
    else if (word.length > 4 && part.length > word.length && nearly(word, part.slice(0, word.length))) best = Math.max(best, 3);
  }
  if (!best && word.length > 2 && full.includes(word)) best = 3;
  return best;
}

export function search<T extends Searchable>(items: readonly T[], query: string, limit = 20): T[] {
  const words = split(query);
  if (!words.length) return [];
  const joined = words.join('');
  const ranked: { item: T; score: number; order: number }[] = [];
  items.forEach((item, order) => {
    const title = split(item.title);
    const flat = title.join('');
    const keys = (item.keywords ?? []).flatMap(split);
    const text = fold(item.text ?? '');
    const textWords = split(item.text ?? '');
    let score = 0;
    for (const word of words) {
      const s = Math.max(
        scoreWord(word, title, flat) * 3,
        scoreWord(word, keys, keys.join(' ')) * 1.8,
        scoreWord(word, textWords, text),
      );
      if (!s) {
        score = 0;
        break;
      }
      score += s;
    }
    if (flat === joined) score += 40;
    else if (flat.startsWith(joined)) score += 14;
    if (score) ranked.push({ item, score: score + (item.weight ?? 0), order });
  });
  return ranked
    .sort((a, b) => b.score - a.score || a.item.title.length - b.item.title.length || a.order - b.order)
    .slice(0, limit)
    .map((r) => r.item);
}
