'use client';
import { forwardRef, useMemo, type HTMLAttributes } from 'react';
import { createRandom } from '../../contour/index.ts';
import { cx, vars } from '../../lib/utils.ts';

export interface ShapeProps extends HTMLAttributes<HTMLDivElement> {
  /** @default circle */
  kind?: 'circle' | 'square' | 'squircle' | 'pill' | 'blob' | 'hexagon' | 'flower';
  /**
   * How the shape meets the light.
   * @default raised
   */
  variant?: 'raised' | 'pressed' | 'convex' | 'concave';
  /**
   * Width in pixels.
   * @default 160
   * @min 24
   * @max 480
   */
  size?: number;
  /**
   * Which blob to draw. The same seed always draws the same one.
   * @default pillow
   */
  seed?: string | number;
  /** Turns slowly. Stays still for people who ask for less motion. */
  spin?: boolean;
}

type Pt = [number, number];

function curve(points: Pt[]): string {
  const n = points.length;
  const at = (i: number) => points[(i + n) % n]!;
  const f = (v: number) => v.toFixed(1);
  let d = `M${f(at(0)[0])} ${f(at(0)[1])}`;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = at(i - 1);
    const [bx, by] = at(i);
    const [cx0, cy0] = at(i + 1);
    const [dx, dy] = at(i + 2);
    d += `C${f(bx + (cx0 - ax) / 6)} ${f(by + (cy0 - ay) / 6)} ${f(cx0 - (dx - bx) / 6)} ${f(cy0 - (dy - by) / 6)} ${f(cx0)} ${f(cy0)}`;
  }
  return `${d}Z`;
}

const ring = (count: number, radius: (angle: number, i: number) => number): Pt[] =>
  Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 - Math.PI / 2;
    const r = radius(a, i);
    return [100 + Math.cos(a) * r, 100 + Math.sin(a) * r];
  });

function shapePath(kind: NonNullable<ShapeProps['kind']>, seed: string | number): string {
  switch (kind) {
    case 'circle':
      return 'M100 8a92 92 0 1 0 0 184a92 92 0 1 0 0-184Z';
    case 'square':
      return 'M34 8h132a26 26 0 0 1 26 26v132a26 26 0 0 1-26 26h-132a26 26 0 0 1-26-26v-132a26 26 0 0 1 26-26Z';
    case 'pill':
      return 'M62 50h76a50 50 0 0 1 0 100h-76a50 50 0 0 1 0-100Z';
    case 'squircle':
      return curve(ring(48, (a) => 92 / (Math.abs(Math.cos(a)) ** 4.4 + Math.abs(Math.sin(a)) ** 4.4) ** (1 / 4.4)));
    case 'hexagon':
      return curve(ring(60, (a) => 84 / Math.cos((((a + Math.PI / 2 + Math.PI * 4) % (Math.PI / 3)) - Math.PI / 6) * 0.92)));
    case 'flower':
      return curve(ring(64, (a) => 80 + Math.cos(a * 6 + Math.PI) * 11));
    case 'blob': {
      const random = createRandom(`blob:${seed}`);
      const waves = [2, 3, 4].map((k) => ({ k, a: (random() * 15) / (k - 0.6), p: random() * 6.28 }));
      return curve(ring(40, (a) => 78 + waves.reduce((sum, w) => sum + Math.sin(a * w.k + w.p) * w.a, 0)));
    }
  }
}

export const Shape = forwardRef<HTMLDivElement, ShapeProps>(function Shape(
  { kind = 'circle', variant = 'raised', size = 160, seed = 'pillow', spin, className, style, children, ...rest },
  ref,
) {
  const d = useMemo(() => shapePath(kind, seed), [kind, seed]);
  // A pressed shape is a sheet with a hole in it, seen through the shape itself.
  const hole = variant === 'pressed' ? `M-200-200h600v600h-600Z${d}` : undefined;
  return (
    <div
      {...rest}
      ref={ref}
      className={cx('pw-shape', className)}
      data-variant={variant}
      data-spin={spin ? '' : undefined}
      style={{ ...vars({ '--size': `${size}px` }), ...style }}
    >
      <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false" style={hole ? { clipPath: `path('${scale(d, size / 200)}')` } : undefined}>
        {hole ? <path className="pw-shape-hole" fillRule="evenodd" d={hole} /> : <path className="pw-shape-face" d={d} />}
      </svg>
      {(variant === 'convex' || variant === 'concave') && (
        <span className="pw-shape-curve" style={{ clipPath: `path('${scale(d, size / 200)}')` }} />
      )}
      {children !== undefined && <div className="pw-shape-content">{children}</div>}
    </div>
  );
});

function scale(d: string, by: number): string {
  // Arc flags must stay 0 or 1, so arcs are scaled number by number with their flags left alone.
  return d.replace(/([a-zA-Z])([^a-zA-Z]*)/g, (_, command: string, args: string) => {
    const numbers = args.match(/-?\d*\.?\d+/g) ?? [];
    const isArc = command.toLowerCase() === 'a';
    const out = numbers.map((n, i) => (isArc && i % 7 >= 2 && i % 7 <= 4 ? n : (Number(n) * by).toFixed(2)));
    return command + out.join(' ');
  });
}
