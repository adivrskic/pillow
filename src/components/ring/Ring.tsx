import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';
import { clamp, cx, vars, type Tone } from '../../lib/utils.ts';

export interface RingProps extends HTMLAttributes<HTMLDivElement> {
  /** What is being measured. Read out, not shown. */
  label: string;
  /**
   * The value.
   * @default 0
   * @min 0
   * @max 100
   */
  value?: number;
  /** @default 100 */
  max?: number;
  /**
   * Diameter in pixels.
   * @default 168
   * @min 64
   * @max 320
   */
  size?: number;
  /**
   * Width of the band, as a share of the radius.
   * @default 0.3
   * @min 0.08
   * @max 0.6
   * @step 0.02
   */
  thickness?: number;
  /** @default accent */
  tone?: Tone;
  /** Two or more colors to run the band through, in place of the tone.
   * @control none
   */
  colors?: readonly string[];
  /** Lets the band shine onto the surface around it. */
  glow?: boolean;
  /** What's shown in the middle. The percentage, unless you say otherwise. */
  children?: ReactNode;
}

export const Ring = forwardRef<HTMLDivElement, RingProps>(function Ring(
  { label, value = 0, max = 100, size = 168, thickness = 0.3, tone = 'accent', colors, glow, className, style, children, ...rest },
  ref,
) {
  const id = useId();
  const share = clamp(value / (max || 1), 0, 1);
  const band = 36 * clamp(thickness, 0.05, 0.7);
  const r = 40 - band / 2;
  const length = 2 * Math.PI * r;
  const percent = `${Math.round(share * 100)}%`;
  const from = colors?.[0];
  const to = colors?.[colors.length - 1];
  return (
    <div
      {...rest}
      ref={ref}
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={percent}
      className={cx('pw-ring', className)}
      data-tone={tone}
      data-glow={glow ? '' : undefined}
      style={{ ...vars({ '--size': `${size}px`, '--band': `${band}%`, '--from': from, '--to': to, '--share': share }), ...style }}
    >
      <span className="pw-ring-well" />
      <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <linearGradient id={id} x1="1" y1="0" x2="0" y2="1">
          <stop className="pw-ring-from" offset="0.1" />
          <stop className="pw-ring-to" offset="0.9" />
        </linearGradient>
        <circle
          className="pw-ring-band"
          cx="50"
          cy="50"
          r={r}
          pathLength={length}
          strokeWidth={band * 0.82}
          strokeDasharray={`${share * length} ${length}`}
          stroke={`url(#${id})`}
          opacity={share > 0 ? 1 : 0}
        />
      </svg>
      <span className="pw-ring-cap" />
      <span className="pw-ring-content">{children ?? percent}</span>
    </div>
  );
});
