'use client';
import { cloneElement, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactElement, type ReactNode } from 'react';
import { setPopover, useAnchored, type Align, type Side } from '../../lib/hooks.ts';
import { Icon } from '../../lib/icons.tsx';
import { cx } from '../../lib/utils.ts';

export interface MenuItem {
  label: string;
  /** Called when the item is chosen. */
  onSelect?: () => void;
  icon?: ReactNode;
  /** A shortcut or a detail, shown at the end of the row. */
  detail?: ReactNode;
  /** Shows a check mark. */
  checked?: boolean;
  danger?: boolean;
  disabled?: boolean;
  /** Makes the item a link. */
  href?: string;
}

export interface MenuProps {
  /** The element that opens the menu, usually a Button. */
  trigger: ReactElement;
  /** The rows of the menu. */
  items: readonly MenuItem[];
  /** What the menu is for. Read out, not shown. */
  label?: string;
  /** @default bottom */
  side?: Side;
  /** @default start */
  align?: Align;
  className?: string;
}

export function Menu({ trigger, items, label, side = 'bottom', align = 'start', className }: MenuProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: '', at: 0 });
  useAnchored(open, anchor, list, { side, align });

  const rows = () => [...(list.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([aria-disabled="true"])') ?? [])];
  const focusRow = (i: number) => {
    const all = rows();
    all[(i + all.length) % all.length]?.focus();
  };
  useEffect(() => {
    setPopover(list.current, open);
    if (!open) return;
    focusRow(0);
    const outside = (event: Event) => {
      const at = event.target as Node;
      if (!list.current?.contains(at) && !anchor.current?.contains(at)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside, true);
    return () => document.removeEventListener('pointerdown', outside, true);
  }, [open]);

  const close = () => {
    setOpen(false);
    anchor.current?.focus();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const all = rows();
    const at = all.indexOf(document.activeElement as HTMLElement);
    if (event.key === 'ArrowDown') focusRow(at + 1);
    else if (event.key === 'ArrowUp') focusRow(at - 1);
    else if (event.key === 'Home') focusRow(0);
    else if (event.key === 'End') focusRow(-1);
    else if (event.key === 'Escape') close();
    else if (event.key === 'Tab') {
      setOpen(false);
      return;
    } else if (event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < 600 ? typed.current.text : '') + event.key.toLowerCase(), at: now };
      const { text } = typed.current;
      const order = [...all.slice(at + (text.length > 1 ? 0 : 1)), ...all];
      order.find((row) => row.dataset.label?.startsWith(text))?.focus();
    } else return;
    event.preventDefault();
    event.stopPropagation();
  };
  const own = trigger.props as { onClick?: (event: unknown) => void; onKeyDown?: (event: KeyboardEvent) => void };
  return (
    <>
      {cloneElement(trigger as ReactElement<Record<string, unknown>>, {
        ref: anchor,
        'aria-haspopup': 'menu',
        'aria-expanded': open,
        'aria-controls': open ? id : undefined,
        onClick: (event: unknown) => {
          own.onClick?.(event);
          setOpen(!open);
        },
        onKeyDown: (event: KeyboardEvent) => {
          own.onKeyDown?.(event);
          if (event.key === 'ArrowDown' && !open) {
            event.preventDefault();
            setOpen(true);
          }
        },
      })}
      <div
        ref={list}
        id={id}
        role="menu"
        aria-label={label}
        popover="manual"
        className={cx('pw-menu', 'pw-raised', className)}
        onKeyDown={onKeyDown}
      >
        {open &&
          items.map((item, i) => {
            const common = {
              role: item.checked === undefined ? 'menuitem' : 'menuitemcheckbox',
              'aria-checked': item.checked,
              'aria-disabled': item.disabled || undefined,
              tabIndex: -1,
              className: 'pw-menu-item',
              'data-label': item.label.toLowerCase(),
              'data-tone': item.danger ? 'danger' : undefined,
              onClick: () => {
                if (item.disabled) return;
                close();
                item.onSelect?.();
              },
            };
            const body = (
              <>
                {(item.icon || item.checked !== undefined) && (
                  <span className="pw-button-icon">{item.icon ?? (item.checked ? <Icon name="check" /> : <span className="pw-icon" />)}</span>
                )}
                <span className="pw-menu-label">{item.label}</span>
                {item.detail && <span className="pw-menu-detail">{item.detail}</span>}
              </>
            );
            return item.href && !item.disabled ? (
              <a key={i} {...common} href={item.href}>
                {body}
              </a>
            ) : (
              <button key={i} type="button" {...common}>
                {body}
              </button>
            );
          })}
      </div>
    </>
  );
}
