import { forwardRef, type HTMLAttributes } from 'react';
import { clamp, cx, vars, type Tone } from '../../lib/utils.ts';

export interface MeterProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** What is being measured. */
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
  /** Keeps the label and the value for screen readers only. */
  hideLabel?: boolean;
  /**
   * Height in pixels.
   * @default 120
   * @min 48
   * @max 320
   */
  size?: number;
  /** @default accent */
  tone?: Tone;
  /** Two colors to run the bar through, in place of the tone.
   * @control none
   */
  colors?: readonly [string, string];
  /** Lets the bar shine onto the surface around it. */
  glow?: boolean;
  /**
   * How the value is written.
   * @control none
   */
  format?: (value: number, max: number) => string;
}

export const Meter = forwardRef<HTMLDivElement, MeterProps>(function Meter(
  {
    label,
    value = 0,
    max = 100,
    hideLabel,
    size = 120,
    tone = 'accent',
    colors,
    glow,
    format = (v, m) => `${Math.round((v / (m || 1)) * 100)}%`,
    className,
    style,
    ...rest
  },
  ref,
) {
  const share = clamp(value / (max || 1), 0, 1);
  const text = format(value, max);
  return (
    <div
      {...rest}
      ref={ref}
      className={cx('pw-meter', className)}
      data-tone={tone}
      data-glow={glow ? '' : undefined}
      style={{ ...vars({ '--size': `${size}px`, '--share': share, '--from': colors?.[0], '--to': colors?.[1] }), ...style }}
    >
      <div
        className="pw-meter-track"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={text}
      >
        {share > 0 && <span className="pw-meter-bar" />}
      </div>
      {!hideLabel && (
        <span className="pw-meter-text" aria-hidden="true">
          <span>{label}</span>
          <strong>{text}</strong>
        </span>
      )}
    </div>
  );
});
