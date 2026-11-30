import { describe, expect, it } from 'vitest';
import { CONTOUR_PATTERNS, createContour, createContourSvg, createRandom, randomSeed } from '../src/contour/index.ts';

const numbers = (d: string) => d.match(/-?\d*\.?\d+/g)!.map(Number);

describe('contour engine', () => {
  it.each(CONTOUR_PATTERNS)('draws %s as closed paths, the same every time', (pattern) => {
    const a = createContour({ pattern, seed: 'moss', levels: 5 });
    expect(a.layers.length).toBeGreaterThanOrEqual(3);
    for (const { d } of a.layers) {
      expect(d).toMatch(/^M/);
      expect(d.match(/M/g)!.length).toBe(d.match(/z/g)!.length);
      expect(numbers(d).every(Number.isFinite)).toBe(true);
    }
    expect(createContour({ pattern, seed: 'moss', levels: 5 })).toEqual(a);
    expect(createContour({ pattern, seed: 'fern', levels: 5 })).not.toEqual(a);
  });

  it('keeps every path connected: no jump is longer than a few grid steps', () => {
    for (const pattern of CONTOUR_PATTERNS) {
      for (const { d } of createContour({ pattern, seed: 3, width: 1200, height: 800 }).layers) {
        for (const loop of d.split('z').filter(Boolean)) {
          const [, rest] = /^M-?[\d.]+[ -]?-?[\d.]+(.*)$/.exec(loop)!;
          const n = numbers(rest!);
          // The first curve has six numbers and the rest have four. The last two of each are the end point.
          const ends = [[n[4]!, n[5]!]];
          for (let i = 6; i + 3 < n.length; i += 4) ends.push([n[i + 2]!, n[i + 3]!]);
          for (const [x, y] of ends) expect(Math.hypot(x!, y!)).toBeLessThan(90);
        }
      }
    }
  });

  it('nests contours inside a drawn outline', () => {
    const square = [[0.2, 0.2], [0.8, 0.2], [0.8, 0.8], [0.2, 0.8]] as const;
    const { layers } = createContour({ outline: square, levels: 4, width: 400, height: 400 });
    expect(layers).toHaveLength(4);
    const width = (d: string) => {
      const [x] = numbers(d);
      return x!;
    };
    expect(new Set(layers.map((l) => width(l.d))).size).toBe(4);
  });

  it('takes any function, and survives one that misbehaves', () => {
    expect(createContour({ field: (x, y) => x * y, levels: 3 }).layers.length).toBeGreaterThan(0);
    expect(() => createContour({ field: () => NaN })).not.toThrow();
    expect(() => createContour({ field: () => 1 })).not.toThrow();
    expect(() => createContour({ outline: [[0, 0], [1, 1]] })).not.toThrow();
  });

  it('keeps levels, detail and size inside their limits', () => {
    expect(createContour({ levels: 400 }).layers.length).toBeLessThanOrEqual(16);
    expect(createContour({ levels: -2 }).layers.length).toBeLessThanOrEqual(1);
    expect(() => createContour({ width: 60, height: 2000, scale: 0 })).not.toThrow();
  });

  it('writes SVG that cannot be broken out of', () => {
    const svg = createContourSvg({ base: '"><script>alert(1)</script>', title: '<b>"x"</b>', seed: '</svg>' });
    expect(svg).not.toContain('<script');
    expect(svg).toContain('&lt;b&gt;&quot;x&quot;&lt;/b&gt;');
    expect(svg.match(/<svg/g)).toHaveLength(1);
  });

  it('makes seeds people can read', () => {
    expect(randomSeed(createRandom('a'))).toMatch(/^[a-z]+-[a-z]+-\d{3}$/);
  });
});
