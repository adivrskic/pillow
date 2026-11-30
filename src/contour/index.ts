/**
 * The contour engine: turns a seed, a preset, a function or a drawn outline into stacked
 * closed paths. It has no dependencies and no DOM, so it runs the same in a browser, on a
 * server, in a build script and inside the MCP server.
 */

export const CONTOUR_PATTERNS = ['terrain', 'islands', 'ripples', 'ridges', 'dunes', 'pebbles'] as const;
export type ContourPattern = (typeof CONTOUR_PATTERNS)[number];

/** A height at a point. `x` and `y` run from -1 to 1 along the shorter side. */
export type ContourField = (x: number, y: number) => number;
export type ContourPoint = readonly [x: number, y: number];

export interface ContourOptions {
  /** Width of the drawing in its own units. */
  width?: number;
  /** Height of the drawing in its own units. */
  height?: number;
  /** The same seed always draws the same contour. */
  seed?: string | number;
  /** Which preset to draw. Ignored when `field` or `outline` is given. */
  pattern?: ContourPattern;
  /** How many sheets are stacked. */
  levels?: number;
  /** Zoom. Larger numbers draw larger shapes. */
  scale?: number;
  /** How rough the edges are, from 0 to 1. */
  detail?: number;
  /** Turns the pattern, in degrees. */
  rotate?: number;
  /** Raised sheets rise toward you. Carved ones are cut down into the surface. */
  mode?: 'raised' | 'carved';
  /** Your own height function. */
  field?: ContourField;
  /** A closed outline to nest contours inside, as points from 0 to 1. */
  outline?: readonly ContourPoint[];
  /** Sampling distance. Smaller is finer and slower. */
  resolution?: number;
}

export interface ContourLayer {
  /** 0 is the lowest sheet. */
  index: number;
  /** An SVG path. Use it with fill-rule="evenodd". */
  d: string;
}

export interface ContourResult {
  width: number;
  height: number;
  layers: ContourLayer[];
}

// ─── seeded randomness ───────────────────────────────────────────────────────

function hash(seed: string | number): number {
  const text = String(seed);
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** A repeatable random number generator (mulberry32). */
export function createRandom(seed: string | number): () => number {
  let a = hash(seed) || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const WORDS_A = ['soft', 'low', 'quiet', 'slow', 'pale', 'deep', 'wide', 'warm', 'still', 'long'];
const WORDS_B = ['dune', 'reef', 'ridge', 'cove', 'basin', 'shoal', 'mesa', 'fjord', 'delta', 'crest'];

/** A readable seed such as "pale-reef-418". Pass it back later to draw the same contour. */
export function randomSeed(random: () => number = Math.random): string {
  const pick = (words: string[]) => words[Math.floor(random() * words.length)];
  return `${pick(WORDS_A)}-${pick(WORDS_B)}-${Math.floor(random() * 900 + 100)}`;
}

function createNoise(random: () => number) {
  const perm = new Uint8Array(512);
  const order = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  for (let i = 0; i < 512; i++) perm[i] = order[i & 255]!;
  const gx = Array.from({ length: 16 }, (_, i) => Math.cos((i * Math.PI) / 8));
  const gy = Array.from({ length: 16 }, (_, i) => Math.sin((i * Math.PI) / 8));
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  return (x: number, y: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const corner = (cx: number, cy: number) => {
      const g = perm[(perm[(xi + cx) & 255]! + yi + cy) & 255]! & 15;
      return gx[g]! * (xf - cx) + gy[g]! * (yf - cy);
    };
    const u = fade(xf);
    const v = fade(yf);
    const top = corner(0, 0) + (corner(1, 0) - corner(0, 0)) * u;
    const bottom = corner(0, 1) + (corner(1, 1) - corner(0, 1)) * u;
    return top + (bottom - top) * v;
  };
}

// ─── height fields ───────────────────────────────────────────────────────────

function presetField(pattern: ContourPattern, seed: string | number, detail: number): ContourField {
  const random = createRandom(`${pattern}:${seed}`);
  const noise = createNoise(random);
  const offset = [random() * 40, random() * 40] as const;
  const rough = (x: number, y: number, frequency: number) =>
    noise(x * frequency + offset[0], y * frequency + offset[1]) +
    noise(x * frequency * 2.1 + 9, y * frequency * 2.1) * 0.45 * detail +
    noise(x * frequency * 4.3, y * frequency * 4.3 + 5) * 0.22 * detail * detail;

  switch (pattern) {
    case 'terrain':
      return (x, y) => {
        const bend = 0.35 + detail * 0.35;
        const wx = x + noise(x * 0.9 + 3, y * 0.9) * bend;
        const wy = y + noise(x * 0.9, y * 0.9 + 7) * bend;
        return rough(wx, wy, 0.95);
      };
    case 'islands': {
      const blobs = Array.from({ length: 5 + Math.floor(random() * 3) }, (_, i) => {
        const angle = i * 2.399 + random() * 0.9;
        const reach = Math.sqrt((i + 0.4) / 6) * 1.35;
        return {
          x: Math.cos(angle) * reach * 1.4,
          y: Math.sin(angle) * reach * 0.85,
          r: 0.34 + random() * 0.34,
          h: 0.7 + random() * 0.5,
        };
      });
      return (x, y) => {
        const wx = x + noise(x * 1.4, y * 1.4) * (0.2 + detail * 0.4);
        const wy = y + noise(x * 1.4 + 11, y * 1.4) * (0.2 + detail * 0.4);
        let sum = 0;
        for (const b of blobs) {
          const dx = wx - b.x;
          const dy = wy - b.y;
          sum += b.h * Math.exp(-(dx * dx + dy * dy) / (b.r * b.r));
        }
        return sum;
      };
    }
    case 'ripples': {
      const cx = random() * 1.1 - 0.55;
      const cy = random() * 0.8 - 0.4;
      return (x, y) => {
        const dx = x - cx;
        const dy = y - cy;
        const wobble = noise(x * 1.1, y * 1.1) * (0.12 + detail * 0.5);
        return -Math.sqrt(dx * dx + dy * dy * 1.15) + wobble;
      };
    }
    case 'ridges': {
      const cx = 0.25 + random() * 0.6;
      const round = 0.12 + random() * 0.14;
      const lean = 0.9 + random() * 0.25;
      return (x, y) => {
        const dx = x - cx;
        const bend = noise(x * 0.9, y * 0.9) * detail * 0.35;
        return y - Math.sqrt(dx * dx + round * round) * lean + bend;
      };
    }
    case 'dunes': {
      const a = 0.16 + random() * 0.14;
      const f = 1.3 + random() * 0.9;
      const p = random() * 6;
      return (x, y) =>
        y * 0.9 +
        Math.sin(x * f + p + y * 0.8) * a +
        Math.sin(x * f * 0.47 + p * 2) * a * 0.9 +
        noise(x * 1.2, y * 0.7) * (0.12 + detail * 0.4);
    }
    case 'pebbles': {
      const stones: [number, number, number][] = [];
      for (let gy = -4; gy <= 4; gy++) {
        for (let gx = -6; gx <= 6; gx++) {
          stones.push([
            (gx + (gy & 1) * 0.5 + (random() - 0.5) * 0.55) * 0.62,
            (gy + (random() - 0.5) * 0.55) * 0.56,
            0.85 + random() * 0.35,
          ]);
        }
      }
      return (x, y) => {
        const wx = x + noise(x * 1.5, y * 1.5) * detail * 0.3;
        const wy = y + noise(x * 1.5 + 4, y * 1.5) * detail * 0.3;
        // A soft minimum keeps neighbouring stones from meeting in a crease.
        let sum = 0;
        for (const [sx, sy, r] of stones) {
          const dx = (wx - sx) / r;
          const dy = (wy - sy) / r;
          sum += Math.exp(-(dx * dx + dy * dy) * 17);
        }
        return -Math.sqrt(Math.max(0, -Math.log(sum + 1e-9) / 17));
      };
    }
  }
}

/** Distance from the outline: positive inside, so contours nest toward the middle. */
function outlineField(outline: readonly ContourPoint[], aspect: number): ContourField {
  const points = outline.map(([x, y]) => [(x * 2 - 1) * Math.max(1, aspect), (y * 2 - 1) * Math.max(1, 1 / aspect)] as const);
  return (x, y) => {
    let best = Infinity;
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [ax, ay] = points[j]!;
      const [bx, by] = points[i]!;
      const ex = bx - ax;
      const ey = by - ay;
      const length = ex * ex + ey * ey || 1e-9;
      const t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / length));
      const dx = x - ax - ex * t;
      const dy = y - ay - ey * t;
      best = Math.min(best, dx * dx + dy * dy);
      if (by > y !== ay > y && x < ((ax - bx) * (y - by)) / (ay - by) + bx) inside = !inside;
    }
    return (inside ? 1 : -1) * Math.sqrt(best);
  };
}

// ─── marching squares ────────────────────────────────────────────────────────

type P = [number, number];

/** Closed loops around every region above `level`. The grid must be lower than `level` all around its rim. */
function trace(grid: Float64Array, cols: number, rows: number, level: number): P[][] {
  const at = (x: number, y: number) => grid[y * cols + x]!;
  const mix = (a: number, b: number) => {
    const t = (level - a) / (b - a);
    return Number.isFinite(t) ? Math.max(0.02, Math.min(0.98, t)) : 0.5;
  };
  // Each crossed edge is a key; every cell joins two (or four) of them. Horizontal edges are even, vertical odd.
  const h = (x: number, y: number) => (y * cols + x) * 2;
  const v = (x: number, y: number) => (y * cols + x) * 2 + 1;
  const next = new Map<number, number>();
  for (let y = 0; y < rows - 1; y++) {
    for (let x = 0; x < cols - 1; x++) {
      const tl = at(x, y) > level;
      const tr = at(x + 1, y) > level;
      const br = at(x + 1, y + 1) > level;
      const bl = at(x, y + 1) > level;
      const code = (tl ? 8 : 0) | (tr ? 4 : 0) | (br ? 2 : 0) | (bl ? 1 : 0);
      const T = h(x, y);
      const R = v(x + 1, y);
      const B = h(x, y + 1);
      const L = v(x, y);
      // Inside is kept on the right, so each edge has exactly one way out.
      switch (code) {
        case 1: next.set(B, L); break;
        case 2: next.set(R, B); break;
        case 3: next.set(R, L); break;
        case 4: next.set(T, R); break;
        case 6: next.set(T, B); break;
        case 7: next.set(T, L); break;
        case 8: next.set(L, T); break;
        case 9: next.set(B, T); break;
        case 11: next.set(R, T); break;
        case 12: next.set(L, R); break;
        case 13: next.set(B, R); break;
        case 14: next.set(L, B); break;
        case 5: {
          const joined = (at(x, y) + at(x + 1, y) + at(x + 1, y + 1) + at(x, y + 1)) / 4 > level;
          if (joined) { next.set(T, L); next.set(B, R); } else { next.set(T, R); next.set(B, L); }
          break;
        }
        case 10: {
          const joined = (at(x, y) + at(x + 1, y) + at(x + 1, y + 1) + at(x, y + 1)) / 4 > level;
          if (joined) { next.set(L, B); next.set(R, T); } else { next.set(L, T); next.set(R, B); }
          break;
        }
      }
    }
  }
  const point = (key: number): P => {
    const cell = key >> 1;
    const x = cell % cols;
    const y = (cell - x) / cols;
    return key & 1 ? [x, y + mix(at(x, y), at(x, y + 1))] : [x + mix(at(x, y), at(x + 1, y)), y];
  };
  const loops: P[][] = [];
  while (next.size) {
    const start = next.keys().next().value as number;
    const loop: P[] = [];
    let key: number | undefined = start;
    while (key !== undefined && next.has(key)) {
      loop.push(point(key));
      const to: number = next.get(key)!;
      next.delete(key);
      key = to;
    }
    if (loop.length > 3) loops.push(loop);
  }
  return loops;
}

/** Evenly spaced points along a closed loop, so the curve through them is smooth. */
function resample(loop: P[], step: number): P[] {
  const lengths: number[] = [0];
  for (let i = 0; i < loop.length; i++) {
    const [ax, ay] = loop[i]!;
    const [bx, by] = loop[(i + 1) % loop.length]!;
    lengths.push(lengths[i]! + Math.hypot(bx - ax, by - ay));
  }
  const total = lengths[loop.length]!;
  const count = Math.max(6, Math.round(total / step));
  const out: P[] = [];
  let j = 0;
  for (let i = 0; i < count; i++) {
    const target = (total * i) / count;
    while (lengths[j + 1]! < target) j++;
    const [ax, ay] = loop[j]!;
    const [bx, by] = loop[(j + 1) % loop.length]!;
    const t = (target - lengths[j]!) / (lengths[j + 1]! - lengths[j]! || 1);
    out.push([ax + (bx - ax) * t, ay + (by - ay) * t]);
  }
  return out;
}

/** Two passes of neighbour averaging take out the stair steps the grid leaves behind. */
function relax(loop: P[], passes = 2): P[] {
  let points = loop;
  for (let k = 0; k < passes; k++) {
    points = points.map((p, i) => {
      const a = points[(i + points.length - 1) % points.length]!;
      const b = points[(i + 1) % points.length]!;
      return [p[0] * 0.5 + (a[0] + b[0]) * 0.25, p[1] * 0.5 + (a[1] + b[1]) * 0.25];
    });
  }
  return points;
}

/** A closed Catmull-Rom curve, written with relative smooth commands to keep it short. */
function smoothPath(points: P[], decimals: number): string {
  const n = points.length;
  const at = (i: number) => points[(i + n) % n]!;
  const unit = 10 ** decimals;
  const r = (v: number) => Math.round(v * unit) / unit;
  const tangent = (i: number): P => [(at(i + 1)[0] - at(i - 1)[0]) / 6, (at(i + 1)[1] - at(i - 1)[1]) / 6];
  let x = r(at(0)[0]);
  let y = r(at(0)[1]);
  let d = `M${x} ${y}`;
  for (let i = 1; i <= n; i++) {
    const [ex, ey] = at(i);
    const [tx, ty] = tangent(i);
    const c2 = `${r(ex - tx - x)} ${r(ey - ty - y)} ${r(ex - x)} ${r(ey - y)}`;
    if (i === 1) {
      const [sx, sy] = tangent(0);
      d += `c${r(sx)} ${r(sy)} ${c2}`;
    } else {
      d += `s${c2}`;
    }
    x = r(ex);
    y = r(ey);
  }
  return decimals ? `${d}z`.replace(/ -/g, '-').replace(/([ c-])0\./g, '$1.') : `${d}z`.replace(/ -/g, '-');
}

/** Draws a contour as stacked layers, lowest first. The same options always give the same paths. */
export function createContour(options: ContourOptions = {}): ContourResult {
  const {
    width = 1200,
    height = 800,
    seed = 'pillow',
    pattern = 'islands',
    scale = 1,
    rotate = 0,
    mode = 'raised',
    field,
    outline,
  } = options;
  const levels = Math.max(1, Math.min(16, Math.round(options.levels ?? 5)));
  const detail = Math.max(0, Math.min(1, options.detail ?? 0.35));
  const step = Math.max(6, options.resolution ?? Math.max(10, Math.sqrt(width * height) / 46));
  const aspect = width / height;
  const drawn = outline && outline.length > 2 ? outline : undefined;
  const height0 = field ?? (drawn ? outlineField(drawn, aspect) : presetField(pattern, seed, detail));

  // The grid reaches past the frame on every side, so the edges it is closed off with are never seen.
  const margin = drawn ? 2 : 4;
  const cols = Math.ceil(width / step) + margin * 2 + 1;
  const rows = Math.ceil(height / step) + margin * 2 + 1;
  const half = Math.min(width, height) / 2;
  const zoom = drawn ? 1 : 1 / Math.max(0.1, scale);
  const turn = (rotate * Math.PI) / 180;
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  const sign = mode === 'carved' ? -1 : 1;
  const grid = new Float64Array(cols * rows);
  let low = Infinity;
  let high = -Infinity;
  for (let gy = 0; gy < rows; gy++) {
    for (let gx = 0; gx < cols; gx++) {
      const px = (((gx - margin) * step - width / 2) / half) * zoom;
      const py = (((gy - margin) * step - height / 2) / half) * zoom;
      const value = height0(px * cos + py * sin, py * cos - px * sin);
      const finite = Number.isFinite(value) ? value : 0;
      grid[gy * cols + gx] = finite;
      if (finite < low) low = finite;
      if (finite > high) high = finite;
    }
  }
  if (drawn) low = 0;
  const span = high - low || 1;

  for (let i = 0; i < grid.length; i++) grid[i]! *= sign;
  const floor = Math.min(sign * low, sign * high) - span;
  for (let x = 0; x < cols; x++) {
    grid[x] = floor;
    grid[(rows - 1) * cols + x] = floor;
  }
  for (let y = 0; y < rows; y++) {
    grid[y * cols] = floor;
    grid[y * cols + cols - 1] = floor;
  }

  const decimals = Math.max(width, height) < 1000 ? 1 : 0;
  const layers: ContourLayer[] = [];
  for (let i = 0; i < levels; i++) {
    const share = drawn ? (i + 0.04) / (levels + 0.35) : (i + 0.85) / (levels + 0.7);
    const threshold = low + span * (sign > 0 ? share : 1 - share);
    const loops = trace(grid, cols, rows, sign * threshold);
    const d = loops
      .map((loop) => resample(loop, 1.15))
      .filter((loop) => loop.length > 6)
      .map((loop) => smoothPath(relax(loop).map(([x, y]) => [(x - margin) * step, (y - margin) * step]), decimals))
      .join('');
    if (d) layers.push({ index: i, d });
  }
  return { width, height, layers };
}

export interface ContourSvgOptions extends ContourOptions {
  /** Surface color, as a hex value. */
  base?: string;
  /** Where the light comes from, in degrees. 0 is straight above and 90 is the right. */
  light?: number;
  /** How far the shadows reach. */
  depth?: number;
  /** How blurred they are. */
  soft?: number;
  /** An accessible title. Leave it out for decoration. */
  title?: string;
}

const escapeXml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function shiftHex(hex: string, amount: number): string {
  const clean = /^#?[0-9a-f]{6}$/i.test(hex) ? hex.replace('#', '') : 'e4ddf7';
  const to = amount > 0 ? 255 : 0;
  const part = Math.abs(amount);
  return `#${[0, 2, 4]
    .map((i) => {
      const c = parseInt(clean.slice(i, i + 2), 16);
      return Math.round(c + (to - c) * part).toString(16).padStart(2, '0');
    })
    .join('')}`;
}

/** The same contour as one self-contained SVG file, shadows included. */
export function createContourSvg(options: ContourSvgOptions = {}): string {
  const { base = '#e4ddf7', light = -45, depth = 1, soft = 1, title } = options;
  const { width, height, layers } = createContour(options);
  const angle = (light * Math.PI) / 180;
  const dx = -Math.sin(angle) * 5 * depth;
  const dy = Math.cos(angle) * 5 * depth;
  const blur = 4.5 * depth * soft;
  const n = (v: number) => +v.toFixed(2);
  const shade = shiftHex(base, -0.2);
  const shine = shiftHex(base, 0.85);
  const fill = (i: number) => shiftHex(base, (i - layers.length / 2) * 0.016);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"${title ? ` role="img"` : ' aria-hidden="true"'}>`,
    title ? `<title>${escapeXml(title)}</title>` : '',
    `<filter id="pw" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">`,
    `<feDropShadow dx="${n(dx)}" dy="${n(dy)}" stdDeviation="${n(blur)}" flood-color="${shade}" result="a"/>`,
    `<feDropShadow in="SourceGraphic" dx="${n(-dx * 0.7)}" dy="${n(-dy * 0.7)}" stdDeviation="${n(blur * 0.7)}" flood-color="${shine}" result="b"/>`,
    `<feMerge><feMergeNode in="a"/><feMergeNode in="b"/></feMerge></filter>`,
    `<rect width="${width}" height="${height}" fill="${shiftHex(base, -0.02)}"/>`,
    ...layers.map(({ d, index }) => `<path filter="url(#pw)" fill="${fill(index)}" fill-rule="evenodd" d="${d}"/>`),
    '</svg>',
  ].join('');
}
