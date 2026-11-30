'use client';
import { cloneElement, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { setPopover, useAnchored, type Side } from '../../lib/hooks.ts';
import { cx } from '../../lib/utils.ts';

export interface TooltipProps {
  /** A few words. Never the only place to learn something important. */
  content: ReactNode;
  /** The element it belongs to. It must be able to take focus. */
  children: ReactElement;
  /** @default top */
  side?: Side;
  /**
   * Milliseconds to wait before it shows.
   * @default 350
   * @min 0
   * @max 1500
   * @step 50
   */
  delay?: number;
  className?: string;
}

export function Tooltip({ content, children, side = 'top', delay = 350, className }: TooltipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useAnchored(open, anchor, tip, { side, gap: 8 });
  useEffect(() => {
    setPopover(tip.current, open);
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const show = (wait: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(true), wait);
  };
  // A moment's grace lets the pointer travel onto the tooltip, so it can be read at high zoom.
  const hide = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), 120);
  };
  const own = children.props as Record<string, ((event: unknown) => void) | undefined>;
  const and = (name: string, next: () => void) => (event: unknown) => {
    own[name]?.(event);
    next();
  };
  return (
    <>
      {cloneElement(children as ReactElement<Record<string, unknown>>, {
        ref: anchor,
        title: undefined,
        'aria-describedby': open ? id : undefined,
        onPointerEnter: and('onPointerEnter', () => show(delay)),
        onPointerLeave: and('onPointerLeave', hide),
        onFocus: and('onFocus', () => {
          if (anchor.current?.matches(':focus-visible')) show(0);
        }),
        onBlur: and('onBlur', hide),
      })}
      <div
        ref={tip}
        id={id}
        role="tooltip"
        popover="manual"
        className={cx('pw-tooltip', className)}
        onPointerEnter={() => show(0)}
        onPointerLeave={hide}
      >
        {open && content}
      </div>
    </>
  );
}
