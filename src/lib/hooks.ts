'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

export const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** A value that can be owned by the parent or kept here. */
export function useControllable<T>(
  value: T | undefined,
  fallback: T,
  onChange?: (value: T) => void,
): [T, (next: T) => void] {
  const [inner, setInner] = useState(fallback);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const latest = useRef(onChange);
  useIsoLayoutEffect(() => {
    latest.current = onChange;
  });
  const set = useCallback(
    (next: T) => {
      if (!controlled) setInner(next);
      latest.current?.(next);
    },
    [controlled],
  );
  return [current, set];
}

export type Side = 'top' | 'bottom' | 'left' | 'right';
export type Align = 'start' | 'center' | 'end';

/** Keeps a floating element next to its anchor, flipping when there is no room. */
export function useAnchored(
  open: boolean,
  anchor: RefObject<HTMLElement | null>,
  floating: RefObject<HTMLElement | null>,
  { side = 'bottom', align = 'center', gap = 10 }: { side?: Side; align?: Align; gap?: number },
) {
  useIsoLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const a = anchor.current?.getBoundingClientRect();
      const el = floating.current;
      if (!a || !el) return;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const vw = document.documentElement.clientWidth;
      const vh = document.documentElement.clientHeight;
      const room = { top: a.top, bottom: vh - a.bottom, left: a.left, right: vw - a.right };
      const opposite = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' } as const;
      const need = (side === 'top' || side === 'bottom' ? h : w) + gap + 8;
      const at: Side = room[side] < need && room[opposite[side]] > room[side] ? opposite[side] : side;
      const along = (start: number, length: number, size: number) =>
        align === 'start' ? start : align === 'end' ? start + length - size : start + (length - size) / 2;
      let x = at === 'left' ? a.left - w - gap : at === 'right' ? a.right + gap : along(a.left, a.width, w);
      let y = at === 'top' ? a.top - h - gap : at === 'bottom' ? a.bottom + gap : along(a.top, a.height, h);
      x = Math.max(8, Math.min(x, vw - w - 8));
      y = Math.max(8, Math.min(y, vh - h - 8));
      el.style.left = `${Math.round(x)}px`;
      el.style.top = `${Math.round(y)}px`;
      el.dataset.side = at;
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(place);
    if (floating.current) observer?.observe(floating.current);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
      observer?.disconnect();
    };
  }, [open, side, align, gap, anchor, floating]);
}

/** Shows or hides a `popover` element, quietly doing nothing where popovers don't exist. */
export function setPopover(el: HTMLElement | null, show: boolean) {
  if (!el || typeof el.showPopover !== 'function') return;
  const shown = el.matches(':popover-open');
  if (show && !shown) el.showPopover();
  if (!show && shown) el.hidePopover();
}
