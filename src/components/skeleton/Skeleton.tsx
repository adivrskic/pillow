import { forwardRef, type HTMLAttributes } from 'react';
import { cx, vars } from '../../lib/utils.ts';

export interface SkeletonProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** @default text */
  shape?: 'text' | 'block' | 'circle';
  /** Any CSS width. */
  width?: string | number;
  /** Any CSS height. Give it the size of what will replace it. */
  height?: string | number;
  /**
   * How many lines of text to stand in for.
   * @default 1
   * @min 1
   * @max 8
   */
  lines?: number;
}

const size = (v: string | number | undefined) => (typeof v === 'number' ? `${v}px` : v);

export const Skeleton = forwardRef<HTMLSpanElement, SkeletonProps>(function Skeleton(
  { shape = 'text', width, height, lines = 1, className, style, ...rest },
  ref,
) {
  return (
    <span
      {...rest}
      ref={ref}
      aria-hidden="true"
      className={cx('pw-skeleton', className)}
      data-shape={shape}
      style={{ ...vars({ '--w': size(width), '--h': size(height) }), ...style }}
    >
      {Array.from({ length: shape === 'text' ? Math.max(1, lines) : 1 }, (_, i) => (
        <span key={i} />
      ))}
    </span>
  );
});
