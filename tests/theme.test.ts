import { describe, expect, it } from 'vitest';
import { contrast, createTheme, oklchToRgb, parseHex, readableAccent, rgbToOklch, schemeFor, THEME_PRESETS, themeVars, toHex } from '../src/theme/index.ts';

describe('theme', () => {
  it('reads colors, long and short', () => {
    expect(toHex(parseHex('#abc')!)).toBe('#aabbcc');
    expect(parseHex('e4ddf7')).not.toBeNull();
    expect(parseHex('undefined')).toBeNull();
    expect(parseHex('#12345')).toBeNull();
  });

  it('converts to OKLCH and back without drifting', () => {
    for (const hex of ['#e4ddf7', '#28233f', '#6a41d8', '#ff0000', '#00ff88', '#000000', '#ffffff']) {
      expect(toHex(oklchToRgb(rgbToOklch(parseHex(hex)!)))).toBe(hex);
    }
  });

  it('measures contrast the way WCAG does', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrast('#777777', '#ffffff')).toBeCloseTo(4.48, 2);
  });

  it.each(THEME_PRESETS)('preset $name passes every check', ({ base, accent }) => {
    const theme = createTheme({ base, accent });
    expect(theme.checks.filter((c) => !c.pass)).toEqual([]);
  });

  it('follows the base into the dark', () => {
    expect(schemeFor('#28233f')).toBe('dark');
    expect(schemeFor('#e4ddf7')).toBe('light');
    expect(schemeFor('var(--x)')).toBeUndefined();
    expect(createTheme({ base: '#28233f' }).css).toContain('color-scheme: dark');
  });

  it('says when a color cannot work, and finds one that does', () => {
    const theme = createTheme({ base: '#e4ddf7', accent: '#d8dcf0' });
    expect(theme.pass).toBe(false);
    const better = readableAccent('#d8dcf0', '#e4ddf7');
    expect(contrast(better, '#e4ddf7')).toBeGreaterThanOrEqual(4.5);
    expect(createTheme({ base: '#8a8f98' }).pass).toBe(false);
  });

  it('never passes on a value it was not given', () => {
    expect(themeVars({ base: '#fff000' })).toEqual({ '--pw-base': '#fff000' });
    expect(createTheme({ base: 'red;}', light: NaN, depth: 900 }).css).not.toContain('red');
    expect(createTheme({ depth: 900 }).input.depth).toBe(3);
  });
});
