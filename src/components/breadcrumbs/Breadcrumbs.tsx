import { cloneElement, forwardRef, type HTMLAttributes, type ReactElement, type ReactNode } from 'react';
import { Icon } from '../../lib/icons.tsx';
import { cx } from '../../lib/utils.ts';

export interface Crumb {
  label: ReactNode;
  href?: string;
  /** A router link to use in place of `href`. */
  render?: ReactElement;
}

export interface BreadcrumbsProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** The path, from the top down. The last one is the page you're on. */
  items: readonly Crumb[];
  /**
   * Read out as the name of the navigation.
   * @default Breadcrumb
   */
  label?: string;
}

export const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(function Breadcrumbs(
  { items, label = 'Breadcrumb', className, ...rest },
  ref,
) {
  return (
    <nav {...rest} ref={ref} aria-label={label} className={cx('pw-crumbs', className)}>
      <ol>
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i}>
              {last ? (
                <span aria-current="page">{item.label}</span>
              ) : item.render ? (
                cloneElement(item.render, {}, item.label)
              ) : (
                <a href={item.href}>{item.label}</a>
              )}
              {!last && <Icon name="right" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});
