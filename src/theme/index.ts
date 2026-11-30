/**
 * Theme math without a browser: what the stylesheet derives from --pw-base and friends,
 * worked out in plain numbers so a theme can be checked for contrast before it ships.
 */

export interface ThemeInput {
  /** The surface color. Every shadow and highlight is derived from it. */
  base?: string;
  /** The color for primary actions and selected states. */
  accent?: string;
  /** Where the light comes from, in degrees. 0 is above, 90 is the right, -45 is the top left. */
  light?: number;
  /** How far things rise. 0 is flat and 2 is exaggerated. */
  depth?: number;
  /** How blurred the shadows are. */
  soft?: number;
  /** How strong light and shade are against the base. */
  intensity?: number;
  /** The corner radius that all others are scaled from, in pixels. */
  radius?: number;
}

export type Scheme = 'light' | 'dark';

export interface ThemeCheck {
  id: 'ink' | 'ink-soft' | 'line' | 'accent' | 'accent-ink' | 'on-accent' | 'status';
  label: string;
  ratio: number;
  needs: number;
  pass: boolean;
}

export interface Theme {
  input: Required<ThemeInput>;
  scheme: Scheme;
  /** Custom properties to put on an element. */
  vars: Record<string, string>;
  /** The derived colors, as hex. */
  colors: Record<'base' | 'shade' | 'shine' | 'well' | 'ink' | 'inkSoft' | 'line' | 'accent' | 'accentInk' | 'onAccent' | 'success' | 'warning' | 'danger' | 'info', string>;
  checks: ThemeCheck[];
  pass: boolean;
  css: string;
}

type Lch = [l: number, c: number, h: number];
type Rgb = [number, number, number];

const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

/** Reads #rgb or #rrggbb, or gives null. */
export function parseHex(value: string): Rgb | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  if (!m) return null;
  const hex = m[1]!.length === 3 ? [...m[1]!].map((c) => c + c).join('') : m[1]!;
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;
}

export const toHex = (rgb: Rgb) =>
  `#${rgb.map((c) => Math.round(clamp(c) * 255).toString(16).padStart(2, '0')).join('')}`;

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

export function rgbToOklch(rgb: Rgb): Lch {
  const [r, g, b] = rgb.map(toLinear) as Rgb;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  return [L, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
}

export function oklchToRgb([L, C, H]: Lch): Rgb {
  const convert = (c: number): Rgb => {
    const a = c * Math.cos((H * Math.PI) / 180);
    const b = c * Math.sin((H * Math.PI) / 180);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ];
  };
  // Out of range, each channel is cut off on its own. That's what browsers paint.
  return convert(C).map((v) => clamp(toGamma(clamp(v)))) as Rgb;
}

const luminance = (rgb: Rgb) => {
  const [r, g, b] = rgb.map(toLinear) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** The WCAG contrast ratio between two hex colors, from 1 to 21. */
export function contrast(a: string, b: string): number {
  const x = luminance(parseHex(a) ?? [0, 0, 0]);
  const y = luminance(parseHex(b) ?? [0, 0, 0]);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** The status colors, as tokens.css has them: for light schemes and for dark ones. */
const STATUS = {
  success: [[0.44, 0.1, 160], [0.8, 0.13, 160]],
  warning: [[0.455, 0.1, 65], [0.82, 0.13, 75]],
  danger: [[0.47, 0.17, 20], [0.77, 0.13, 20]],
  info: [[0.45, 0.11, 245], [0.79, 0.1, 240]],
} satisfies Record<string, [Lch, Lch]>;

export const THEME_DEFAULTS: Required<ThemeInput> = {
  base: '#e4ddf7',
  accent: '#6a41d8',
  light: -45,
  depth: 1,
  soft: 1,
  intensity: 1,
  radius: 16,
};

/** Ready-made starting points. Each one passes every contrast check. */
export const THEME_PRESETS: { name: string; base: string; accent: string }[] = [
  { name: 'Lavender', base: '#e4ddf7', accent: '#6a41d8' },
  { name: 'Lilac', base: '#efe4f6', accent: '#8a3bb8' },
  { name: 'Periwinkle', base: '#e1e3f8', accent: '#4b4fd0' },
  { name: 'Orchid', base: '#f4e4f1', accent: '#a83590' },
  { name: 'Pearl', base: '#efedf6', accent: '#5b36b4' },
  { name: 'Dusk', base: '#28233f', accent: '#b8a0ff' },
  { name: 'Plum', base: '#2f2238', accent: '#dba4f2' },
  { name: 'Midnight', base: '#1e1d38', accent: '#a4a8ff' },
];

const num = (value: number | undefined, fallback: number, lo: number, hi: number) =>
  typeof value === 'number' && Number.isFinite(value) ? clamp(value, lo, hi) : fallback;

/** Works a theme out in full: custom properties, derived colors, contrast checks and CSS to paste. */
export function createTheme(options: ThemeInput = {}): Theme {
  const baseRgb = parseHex(options.base ?? '') ?? parseHex(THEME_DEFAULTS.base)!;
  const [l, c, h] = rgbToOklch(baseRgb);
  const scheme: Scheme = l < 0.6 ? 'dark' : 'light';
  const accentRgb =
    parseHex(options.accent ?? '') ?? parseHex(scheme === 'dark' ? '#b8a0ff' : THEME_DEFAULTS.accent)!;
  const [al, ac, ah] = rgbToOklch(accentRgb);
  const input: Required<ThemeInput> = {
    base: toHex(baseRgb),
    accent: toHex(accentRgb),
    light: num(options.light, THEME_DEFAULTS.light, -360, 360),
    depth: num(options.depth, 1, 0, 3),
    soft: num(options.soft, 1, 0.1, 3),
    intensity: num(options.intensity, 1, 0, 2),
    radius: num(options.radius, 16, 0, 48),
  };
  const flip = l < 0.6 ? 1 : 0;
  const hex = (L: number, C: number, H = h) => toHex(oklchToRgb([clamp(L), Math.max(0, C), H]));
  const colors = {
    base: input.base,
    shade: hex(l - (0.085 + 0.03 * l) * input.intensity, c * 2.2),
    shine: hex(l + (0.04 + 0.05 * l) * input.intensity, c),
    well: hex(l - 0.016, c * 1.2),
    ink: hex(0.4 + flip * 0.52, Math.min(c * 5, 0.095) * (1 - flip * 0.7)),
    inkSoft: hex(0.475 + flip * 0.285, Math.min(c * 4, 0.075) * (1 - flip * 0.6)),
    line: hex(0.585 + flip * 0.035, Math.min(c * 4, 0.07) * (1 - flip * 0.4)),
    accent: input.accent,
    accentInk: hex(scheme === 'dark' ? Math.max(al, 0.76) : Math.min(al, 0.5), ac, ah),
    onAccent: hex(al < 0.66 ? 0.99 : 0.2, 0, 0),
    ...(Object.fromEntries(Object.entries(STATUS).map(([name, pair]) => [name, toHex(oklchToRgb(pair[flip] as Lch))])) as Record<keyof typeof STATUS, string>),
  };
  const check = (id: ThemeCheck['id'], label: string, a: string, b: string, needs: number): ThemeCheck => {
    const ratio = Math.round(contrast(a, b) * 100) / 100;
    return { id, label, ratio, needs, pass: ratio >= needs };
  };
  const faintest = (Object.keys(STATUS) as (keyof typeof STATUS)[]).map((name) => colors[name]).sort((a, b) => contrast(a, colors.well) - contrast(b, colors.well))[0]!;
  const checks = [
    check('ink', 'Text on the base', colors.ink, colors.base, 4.5),
    check('ink-soft', 'Quiet text in a well', colors.inkSoft, colors.well, 4.5),
    check('line', 'Marks and outlines', colors.line, colors.base, 3),
    check('accent', 'Accent fills on the base', colors.accent, colors.base, 3),
    check('accent-ink', 'Accent text on the base', colors.accentInk, colors.base, 4.5),
    check('on-accent', 'Text on the accent', colors.onAccent, colors.accent, 4.5),
    check('status', 'Status colors in a well', faintest, colors.well, 4.5),
  ];
  const vars: Record<string, string> = {
    '--pw-base': input.base,
    '--pw-accent': input.accent,
    '--pw-light': `${input.light}deg`,
    '--pw-depth': String(input.depth),
    '--pw-soft': String(input.soft),
    '--pw-intensity': String(input.intensity),
    '--pw-radius': `${input.radius}px`,
  };
  const css = `:root {\n  color-scheme: ${scheme};\n${Object.entries(vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n')}\n}\n`;
  return { input, scheme, vars, colors, checks, pass: checks.every((x) => x.pass), css };
}

/** Only the custom properties that were asked for, so a nested theme inherits the rest. */
export function themeVars(options: ThemeInput): Record<string, string> {
  const vars: Record<string, string> = {};
  if (options.base) vars['--pw-base'] = options.base;
  if (options.accent) vars['--pw-accent'] = options.accent;
  if (options.light !== undefined) vars['--pw-light'] = `${options.light}deg`;
  if (options.depth !== undefined) vars['--pw-depth'] = String(options.depth);
  if (options.soft !== undefined) vars['--pw-soft'] = String(options.soft);
  if (options.intensity !== undefined) vars['--pw-intensity'] = String(options.intensity);
  if (options.radius !== undefined) vars['--pw-radius'] = `${options.radius}px`;
  return vars;
}

/** Whether a base color wants the light or the dark scheme. Undefined when it isn't a hex value. */
export function schemeFor(base: string | undefined): Scheme | undefined {
  const rgb = base ? parseHex(base) : null;
  return rgb ? (rgbToOklch(rgb)[0] < 0.6 ? 'dark' : 'light') : undefined;
}

/** The nearest accent to the one asked for that can hold text on this base. */
export function readableAccent(accent: string, base: string): string {
  const rgb = parseHex(accent);
  if (!rgb) return accent;
  const [, c, h] = rgbToOklch(rgb);
  let [l] = rgbToOklch(rgb);
  const down = schemeFor(base) !== 'dark';
  for (let i = 0; i < 60 && contrast(toHex(oklchToRgb([l, c, h])), base) < 4.5; i++) l += down ? -0.01 : 0.01;
  return toHex(oklchToRgb([clamp(l), c, h]));
}
