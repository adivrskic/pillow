import { cloneElement, forwardRef, type HTMLAttributes, type ReactElement, type ReactNode } from 'react';
import { cx } from '../../lib/utils.ts';

export interface DockItem {
  label: string;
  icon: ReactNode;
  /** Marks where you are. */
  current?: boolean;
  onClick?: () => void;
  href?: string;
  /** A router link to use in place of `href`. */
  render?: ReactElement;
  /** A count on the corner of the icon. */
  badge?: number;
}

export interface DockProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** The places to go. Three to five work best. */
  items: readonly DockItem[];
  /**
   * Read out as the name of the navigation.
   * @default Main
   */
  label?: string;
  /** Writes the name under each icon. */
  showLabels?: boolean;
  /** @default horizontal */
  orientation?: 'horizontal' | 'vertical';
  /** @default raised */
  variant?: 'raised' | 'flat';
}

export const Dock = forwardRef<HTMLElement, DockProps>(function Dock(
  { items, label = 'Main', showLabels, orientation = 'horizontal', variant = 'raised', className, ...rest },
  ref,
) {
  return (
    <nav {...rest} ref={ref} aria-label={label} className={cx('pw-dock', className)} data-orientation={orientation} data-variant={variant}>
      <ul>
        {items.map((item) => {
          const props = {
            className: 'pw-dock-item',
            title: showLabels ? undefined : item.label,
            'aria-label': showLabels ? undefined : item.badge ? `${item.label}, ${item.badge} new` : item.label,
            'aria-current': item.current ? ('page' as const) : undefined,
            onClick: item.onClick,
          };
          const body = (
            <>
              <span className="pw-dock-icon">{item.icon}</span>
              {showLabels && <span>{item.label}</span>}
              {item.badge ? (
                <span className="pw-dock-badge" aria-hidden="true">
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              ) : null}
              {item.badge && showLabels ? <span className="pw-sr">, {item.badge} new</span> : null}
            </>
          );
          return (
            <li key={item.label}>
              {item.render ? (
                cloneElement(item.render as ReactElement<Record<string, unknown>>, props, body)
              ) : item.href ? (
                <a {...props} href={item.href}>
                  {body}
                </a>
              ) : (
                <button {...props} type="button">
                  {body}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
});
