'use client';
import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';
import { Icon } from '../../lib/icons.tsx';
import { cx } from '../../lib/utils.ts';

export interface AccordionItem {
  title: ReactNode;
  content: ReactNode;
  /** Starts open. */
  open?: boolean;
  key?: string;
}

export interface AccordionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'title'> {
  /** The sections. */
  items: readonly AccordionItem[];
  /** Keeps only one section open at a time. */
  single?: boolean;
  /** @default flat */
  variant?: 'flat' | 'raised';
}

export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(function Accordion(
  { items, single, variant = 'flat', className, ...rest },
  ref,
) {
  const name = useId();
  return (
    <div {...rest} ref={ref} className={cx('pw-accordion', className)} data-variant={variant}>
      {items.map((item, i) => (
        <details key={item.key ?? i} className="pw-accordion-item" name={single ? name : undefined} open={item.open}>
          <summary className="pw-accordion-title">
            <span>{item.title}</span>
            <span className="pw-accordion-mark">
              <Icon name="down" />
            </span>
          </summary>
          <div className="pw-accordion-content">{item.content}</div>
        </details>
      ))}
    </div>
  );
});
