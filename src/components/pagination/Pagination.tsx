'use client';
import { forwardRef, type HTMLAttributes } from 'react';
import { useControllable } from '../../lib/hooks.ts';
import { Icon } from '../../lib/icons.tsx';
import { clamp, cx } from '../../lib/utils.ts';

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange' | 'children'> {
  /**
   * How many pages there are.
   * @min 1
   * @max 40
   */
  count: number;
  /** The page you're on, from 1, when the parent owns it. */
  page?: number;
  /**
   * The page to start on.
   * @default 1
   */
  defaultPage?: number;
  /**
   * Called with the new page.
   * @control none
   */
  onPageChange?: (page: number) => void;
  /**
   * How many pages are shown on each side of the current one.
   * @default 1
   * @min 0
   * @max 4
   */
  siblings?: number;
  /**
   * Read out as the name of the navigation.
   * @default Pages
   */
  label?: string;
}

/** The pages to show: the ends, the current one, its neighbours, and 0 for each gap. */
export function pageRange(page: number, count: number, siblings = 1): number[] {
  const size = siblings * 2 + 5;
  if (count <= size) return Array.from({ length: count }, (_, i) => i + 1);
  const start = clamp(page - siblings, 3, count - siblings * 2 - 2);
  const middle = Array.from({ length: siblings * 2 + 1 }, (_, i) => start + i);
  return [1, start > 3 ? 0 : 2, ...middle, start + siblings * 2 < count - 2 ? 0 : count - 1, count];
}

export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  { count, page, defaultPage = 1, onPageChange, siblings = 1, label = 'Pages', className, ...rest },
  ref,
) {
  const total = Math.max(1, Math.floor(count));
  const [current, setCurrent] = useControllable(page, defaultPage, onPageChange);
  const at = clamp(current, 1, total);
  const step = (to: number, name: string, icon: 'left' | 'right') => (
    <button
      type="button"
      className="pw-page-button"
      aria-label={name}
      disabled={to < 1 || to > total}
      onClick={() => setCurrent(to)}
    >
      <Icon name={icon} />
    </button>
  );
  return (
    <nav {...rest} ref={ref} aria-label={label} className={cx('pw-pages', className)}>
      <ul>
        <li>{step(at - 1, 'Previous page', 'left')}</li>
        {pageRange(at, total, Math.max(0, Math.floor(siblings))).map((n, i) => (
          <li key={n || `gap-${i}`}>
            {n ? (
              <button
                type="button"
                className="pw-page-button"
                aria-label={`Page ${n}`}
                aria-current={n === at ? 'page' : undefined}
                onClick={() => setCurrent(n)}
              >
                {n}
              </button>
            ) : (
              <span className="pw-page-gap" aria-hidden="true">
                …
              </span>
            )}
          </li>
        ))}
        <li>{step(at + 1, 'Next page', 'right')}</li>
      </ul>
    </nav>
  );
});
