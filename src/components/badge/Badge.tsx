import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx, type Tone } from '../../lib/utils.ts';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** @default neutral */
  tone?: Tone;
  /** @default raised */
  variant?: 'raised' | 'pressed' | 'solid';
  /** A number to show in place of text. */
  count?: number;
  /**
   * The highest number shown before it becomes "99+".
   * @default 99
   */
  max?: number;
  /** Puts a dot before the text. */
  dot?: boolean;
  /** The text of the badge. */
  children?: ReactNode;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { tone = 'neutral', variant = 'raised', count, max = 99, dot, className, children, ...rest },
  ref,
) {
  return (
    <span {...rest} ref={ref} className={cx('pw-badge', className)} data-tone={tone} data-variant={variant}>
      {dot && <span className="pw-badge-dot" />}
      {count === undefined ? children : count > max ? `${max}+` : count}
    </span>
  );
});
