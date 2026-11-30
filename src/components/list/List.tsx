import { createElement, forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/utils.ts';

export interface ListItem {
  title: ReactNode;
  /** A second line under the title. */
  text?: ReactNode;
  /** An icon, an Avatar or a picture. */
  start?: ReactNode;
  /** A Badge, a Switch or a detail. */
  end?: ReactNode;
  /** Makes the row a button. */
  onClick?: () => void;
  /** Makes the row a link. */
  href?: string;
  /** Marks the row as the current one. */
  current?: boolean;
  key?: string;
}

export interface ListProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** The rows. */
  items: readonly (ListItem | string)[];
  /** Read out as the name of the list. */
  label?: string;
  /**
   * Separate rows stand out one by one. Joined rows share one surface.
   * @default joined
   */
  variant?: 'joined' | 'separate' | 'flat';
  /** Numbers the rows. */
  ordered?: boolean;
}

export const List = forwardRef<HTMLUListElement, ListProps>(function List(
  { items, label, variant = 'joined', ordered, className, ...rest },
  ref,
) {
  return createElement(
    ordered ? 'ol' : 'ul',
    { ...rest, ref, 'aria-label': label, className: cx('pw-list', className), 'data-variant': variant },
    items.map((entry, i) => {
      const item: ListItem = typeof entry === 'string' ? { title: entry } : entry;
      const body = (
        <>
          {item.start && <span className="pw-list-slot">{item.start}</span>}
          <span className="pw-list-text">
            <span className="pw-list-title">{item.title}</span>
            {item.text && <span className="pw-field-hint">{item.text}</span>}
          </span>
          {item.end && <span className="pw-list-slot">{item.end}</span>}
        </>
      );
      const common = { className: 'pw-list-row', 'aria-current': item.current ? ('true' as const) : undefined };
      return (
        <li key={item.key ?? i}>
          {item.href ? (
            <a {...common} href={item.href}>
              {body}
            </a>
          ) : item.onClick ? (
            <button {...common} type="button" onClick={item.onClick}>
              {body}
            </button>
          ) : (
            <div {...common}>{body}</div>
          )}
        </li>
      );
    }),
  );
});
