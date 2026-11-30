import { forwardRef, type HTMLAttributes } from 'react';
import { cx, vars, type Tone } from '../../lib/utils.ts';

export interface SpinnerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /**
   * What is being waited for. Read out, not shown.
   * @default Loading
   */
  label?: string;
  /**
   * Diameter in pixels.
   * @default 64
   * @min 20
   * @max 200
   */
  size?: number;
  /** @default accent */
  tone?: Tone;
  /** @default orbit */
  variant?: 'orbit' | 'arc' | 'pulse';
}

export const Spinner = forwardRef<HTMLDivElement, SpinnerProps>(function Spinner(
  { label = 'Loading', size = 64, tone = 'accent', variant = 'orbit', className, style, ...rest },
  ref,
) {
  return (
    <div
      {...rest}
      ref={ref}
      role="status"
      className={cx('pw-spinner', className)}
      data-variant={variant}
      data-tone={tone}
      style={{ ...vars({ '--size': `${size}px` }), ...style }}
    >
      <span className="pw-spinner-part" />
      <span className="pw-sr">{label}</span>
    </div>
  );
});
