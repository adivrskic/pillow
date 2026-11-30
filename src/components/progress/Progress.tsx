import { forwardRef, type HTMLAttributes } from 'react';
import { clamp, cx, vars, type Tone } from '../../lib/utils.ts';

export interface ProgressProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** What is under way. Read out, and shown when `showLabel` is set. */
  label: string;
  /** How far along it is. Leave it out when you can't tell.
   * @min 0
   * @max 100
   */
  value?: number;
  /** @default 100 */
  max?: number;
  /** Shows the label and the percentage above the bar. */
  showLabel?: boolean;
  /** @default accent */
  tone?: Tone;
  /** Lets the bar shine onto the surface around it. */
  glow?: boolean;
}

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress(
  { label, value, max = 100, showLabel, tone = 'accent', glow, className, style, ...rest },
  ref,
) {
  const share = value === undefined ? undefined : clamp(value / (max || 1), 0, 1);
  const percent = share === undefined ? undefined : `${Math.round(share * 100)}%`;
  return (
    <div
      {...rest}
      ref={ref}
      className={cx('pw-progress', className)}
      data-tone={tone}
      data-glow={glow ? '' : undefined}
      style={{ ...vars({ '--share': share }), ...style }}
    >
      {showLabel && (
        <div className="pw-slider-head" aria-hidden="true">
          <span className="pw-field-label">{label}</span>
          {percent && <span className="pw-slider-value">{percent}</span>}
        </div>
      )}
      <div
        className="pw-progress-track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={percent}
        data-busy={share === undefined ? '' : undefined}
      >
        <span className="pw-progress-bar" />
      </div>
    </div>
  );
});
