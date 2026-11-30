'use client';
import { cloneElement, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { setPopover, useAnchored, type Align, type Side } from '../../lib/hooks.ts';
import { cx } from '../../lib/utils.ts';

export interface PopoverProps {
  /** The element that opens it, usually a Button. */
  trigger: ReactElement;
  /** What's inside. A function gets `close` to call when it's done. */
  children: ReactNode | ((close: () => void) => ReactNode);
  /** The name of the popover. Read out, not shown. */
  label: string;
  /** @default bottom */
  side?: Side;
  /** @default center */
  align?: Align;
  className?: string;
}

export function Popover({ trigger, children, label, side = 'bottom', align = 'center', className }: PopoverProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useAnchored(open, anchor, panel, { side, align });
  useEffect(() => {
    setPopover(panel.current, open);
    if (!open) return;
    const first = panel.current?.querySelector<HTMLElement>('a[href], button:not(:disabled), input:not(:disabled), select, textarea, [tabindex="0"]');
    (first ?? panel.current)?.focus();
    const outside = (event: Event) => {
      const at = event.target as Node;
      if (!panel.current?.contains(at) && !anchor.current?.contains(at)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside, true);
    return () => document.removeEventListener('pointerdown', outside, true);
  }, [open]);
  const close = () => {
    setOpen(false);
    anchor.current?.focus();
  };
  const own = trigger.props as { onClick?: (event: unknown) => void };
  return (
    <>
      {cloneElement(trigger as ReactElement<Record<string, unknown>>, {
        ref: anchor,
        'aria-haspopup': 'dialog',
        'aria-expanded': open,
        'aria-controls': open ? id : undefined,
        onClick: (event: unknown) => {
          own.onClick?.(event);
          setOpen(!open);
        },
      })}
      <div
        ref={panel}
        id={id}
        role="dialog"
        aria-label={label}
        tabIndex={-1}
        popover="manual"
        className={cx('pw-popover', 'pw-raised', className)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.stopPropagation();
            close();
          }
        }}
        onBlur={(event) => {
          // Tabbing out of the panel closes it. Clicks are handled above.
          const to = event.relatedTarget as Node | null;
          if (to && !panel.current?.contains(to) && !anchor.current?.contains(to)) setOpen(false);
        }}
      >
        {open && (typeof children === 'function' ? children(close) : children)}
      </div>
    </>
  );
}
