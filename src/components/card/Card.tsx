import { createElement, forwardRef, type HTMLAttributes, type ReactElement, type ReactNode } from 'react';
import { cx, renderAs } from '../../lib/utils.ts';

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The card's title. */
  heading?: ReactNode;
  /**
   * Which heading element the title is, so the page's outline stays in order.
   * @default 3
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** The body text under the title. */
  text?: ReactNode;
  /** An image, a Contour or anything else to show at the top. */
  media?: ReactNode;
  /** Buttons or links at the bottom. */
  actions?: ReactNode;
  /** Something at the end of the title row, such as a Badge. */
  aside?: ReactNode;
  /** @default start */
  align?: 'start' | 'center';
  /** @default raised */
  variant?: 'raised' | 'pressed' | 'flat';
  /** Makes the whole card one link. Leave out other links and buttons inside it. */
  href?: string;
  /** Renders another element in place of the card, such as a router link. */
  render?: ReactElement;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { heading, headingLevel = 3, text, media, actions, aside, align = 'start', variant = 'raised', href, render, className, children, ...rest },
  ref,
) {
  return renderAs(render, href !== undefined ? 'a' : 'div', {
    ...rest,
    ref,
    ...(href !== undefined ? { href } : null),
    className: cx('pw-card', className),
    'data-variant': variant,
    'data-align': align,
    'data-interactive': href !== undefined || render ? '' : undefined,
    children: (
      <>
        {media && <div className="pw-card-media">{media}</div>}
        {(heading || aside) && (
          <div className="pw-card-head">
            {heading && createElement(`h${headingLevel}`, { className: 'pw-card-heading' }, heading)}
            {aside}
          </div>
        )}
        {text && <p className="pw-card-text">{text}</p>}
        {children}
        {actions && <div className="pw-card-actions">{actions}</div>}
      </>
    ),
  });
});
