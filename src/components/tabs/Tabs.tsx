'use client';
import { forwardRef, useId, useRef, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { useControllable } from '../../lib/hooks.ts';
import { cx } from '../../lib/utils.ts';

export interface TabItem {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  content?: ReactNode;
  disabled?: boolean;
}

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'children'> {
  /** What the tabs choose between. Read out, not shown. */
  label: string;
  /** The tabs, each with its panel. */
  items: readonly TabItem[];
  /** The open tab, when the parent owns it. */
  value?: string;
  /** The tab to start on. The first one, unless you say otherwise. */
  defaultValue?: string;
  /**
   * Called with the new tab.
   * @control none
   */
  onValueChange?: (value: string) => void;
  /** @default horizontal */
  orientation?: 'horizontal' | 'vertical';
  /** Keeps the panels of closed tabs on the page, so what's typed in them isn't lost. */
  keepMounted?: boolean;
}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { label, items, value, defaultValue, onValueChange, orientation = 'horizontal', keepMounted, className, ...rest },
  ref,
) {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useControllable(value, defaultValue ?? items[0]?.value ?? '', onValueChange);
  const onKeyDown = (event: KeyboardEvent) => {
    const vertical = orientation === 'vertical';
    const rtl = !vertical && list.current ? getComputedStyle(list.current).direction === 'rtl' : false;
    const tabs = [...(list.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)') ?? [])];
    const at = tabs.indexOf(event.target as HTMLButtonElement);
    const forward = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
    const to = { [forward]: at + 1, [back]: at - 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (to === undefined || at < 0) return;
    event.preventDefault();
    const tab = tabs[(to + tabs.length) % tabs.length]!;
    tab.focus();
    setCurrent(tab.value);
  };
  return (
    <div {...rest} ref={ref} className={cx('pw-tabs', className)} data-orientation={orientation}>
      <div ref={list} role="tablist" aria-label={label} aria-orientation={orientation} className="pw-tabs-list" onKeyDown={onKeyDown}>
        {items.map((item, i) => {
          const on = item.value === current;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              id={`${id}-t${i}`}
              value={item.value}
              className="pw-tab"
              aria-selected={on}
              aria-controls={on || keepMounted ? `${id}-p${i}` : undefined}
              tabIndex={on ? 0 : -1}
              disabled={item.disabled}
              onClick={() => setCurrent(item.value)}
            >
              {item.icon && <span className="pw-button-icon">{item.icon}</span>}
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item, i) =>
        item.content !== undefined && (item.value === current || keepMounted) ? (
          <div
            key={item.value}
            role="tabpanel"
            id={`${id}-p${i}`}
            aria-labelledby={`${id}-t${i}`}
            className="pw-tabs-panel"
            tabIndex={0}
            hidden={item.value !== current}
          >
            {item.content}
          </div>
        ) : null,
      )}
    </div>
  );
});
