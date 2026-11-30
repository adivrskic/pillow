'use client';
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Icon } from '../../lib/icons.tsx';
import { setPopover } from '../../lib/hooks.ts';
import { cx } from '../../lib/utils.ts';

export interface ToastOptions {
  /** A line under the title. */
  text?: ReactNode;
  tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
  /** Seconds before it goes away. 0 keeps it until it's dismissed. */
  duration?: number;
  /** One thing the person can do about it. */
  action?: { label: string; onClick: () => void };
  /** Replaces the toast with the same id, such as "saving" turning into "saved". */
  id?: string;
}

interface ToastEntry extends ToastOptions {
  id: string;
  title: ReactNode;
  stamp: number;
}

let entries: readonly ToastEntry[] = [];
let count = 0;
const listeners = new Set<() => void>();
const none: readonly ToastEntry[] = [];
const publish = (next: readonly ToastEntry[]) => {
  entries = next;
  listeners.forEach((listener) => listener());
};

/** Shows a message and gives back its id. Needs a Toaster somewhere on the page. */
export function toast(title: ReactNode, options: ToastOptions = {}): string {
  const id = options.id ?? `toast-${++count}`;
  const entry: ToastEntry = { ...options, id, title, stamp: ++count };
  publish(entries.some((e) => e.id === id) ? entries.map((e) => (e.id === id ? entry : e)) : [...entries, entry]);
  return id;
}

/** Takes one message away, or all of them. */
toast.dismiss = (id?: string) => publish(id === undefined ? [] : entries.filter((e) => e.id !== id));

export interface ToastProps extends Omit<ToastOptions, 'id'> {
  /** What happened. */
  title: ReactNode;
  /**
   * Called when it's dismissed or its time is up.
   * @control none
   */
  onClose?: () => void;
  /**
   * What the close button is called.
   * @default Dismiss
   */
  closeLabel?: string;
  className?: string;
}

export interface ToasterProps {
  /** @default bottom-end */
  position?: 'top' | 'top-end' | 'bottom' | 'bottom-end';
  /**
   * Seconds a message stays, unless it says otherwise.
   * @default 5
   * @min 1
   * @max 20
   */
  duration?: number;
  /**
   * Read out as the name of the region.
   * @default Notifications
   */
  label?: string;
  /**
   * The most messages shown at once. The rest wait their turn.
   * @default 4
   * @min 1
   * @max 8
   */
  limit?: number;
}

/** One message. Most apps want `toast()` with a Toaster instead. */
export function Toast({ title, text, tone = 'neutral', duration = 0, action, onClose, closeLabel = 'Dismiss', className }: ToastProps) {
  const [paused, setPaused] = useState(false);
  const left = useRef(duration * 1000);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    left.current = duration * 1000;
  }, [duration]);
  useEffect(() => {
    if (!duration || paused) return;
    const began = Date.now();
    const timer = setTimeout(() => close.current?.(), left.current);
    return () => {
      clearTimeout(timer);
      left.current = Math.max(800, left.current - (Date.now() - began));
    };
  }, [duration, paused]);
  return (
    <div
      className={cx('pw-toast', className)}
      data-tone={tone}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {tone !== 'neutral' && (
        <span className="pw-alert-icon">
          <Icon name={tone} />
        </span>
      )}
      <div className="pw-alert-body">
        <span className="pw-alert-heading">{title}</span>
        {text && <span className="pw-field-hint">{text}</span>}
      </div>
      {action && (
        <button
          type="button"
          className="pw-button pw-control"
          data-variant="quiet"
          data-tone="accent"
          data-size="sm"
          onClick={() => {
            action.onClick();
            onClose?.();
          }}
        >
          {action.label}
        </button>
      )}
      <button type="button" className="pw-field-action" aria-label={closeLabel} onClick={onClose}>
        <Icon name="close" />
      </button>
    </div>
  );
}

/** Where messages from `toast()` appear. Put one near the root of the app. */
export function Toaster({ position = 'bottom-end', duration = 5, label = 'Notifications', limit = 4 }: ToasterProps) {
  const region = useRef<HTMLDivElement>(null);
  const all = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => entries,
    () => none,
  );
  const any = all.length > 0;
  // In the top layer, so messages show above an open dialog.
  useEffect(() => setPopover(region.current, any), [any]);
  return (
    <div ref={region} popover="manual" role="region" aria-label={label} aria-live="polite" className="pw-toaster" data-position={position}>
      {all.slice(0, limit).map((entry) => (
        <Toast
          key={`${entry.id}:${entry.stamp}`}
          {...entry}
          duration={entry.duration ?? duration}
          onClose={() => toast.dismiss(entry.id)}
        />
      ))}
    </div>
  );
}
