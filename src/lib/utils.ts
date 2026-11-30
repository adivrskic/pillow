import { cloneElement, createElement, type CSSProperties, type ElementType, type ReactElement, type ReactNode, type Ref } from 'react';

export type Size = 'sm' | 'md' | 'lg';
export type Tone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

/** Custom properties in a style object, without fighting the types. */
export const vars = (values: Record<string, string | number | undefined>): CSSProperties => values as CSSProperties;

export function mergeRefs<T>(...refs: (Ref<T> | undefined)[]) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === 'function') ref(node);
      else if (ref) (ref as { current: T | null }).current = node;
    }
  };
}

type AnyProps = Record<string, unknown> & { className?: string; style?: CSSProperties; children?: ReactNode };

/**
 * Renders `tag`, or the element handed over as `render` with the same props merged in. That is how a
 * Button becomes a router link without this package knowing about any router.
 */
export function renderAs(render: ReactElement | undefined, tag: ElementType, props: AnyProps): ReactElement {
  if (!render) return createElement(tag, props);
  const own = render.props as AnyProps;
  return cloneElement(render as ReactElement<AnyProps>, {
    ...props,
    ...own,
    className: cx(props.className, own.className),
    style: { ...props.style, ...own.style },
    children: own.children ?? props.children,
  });
}

export const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/** Rounds to a step without the trailing 0.30000000000000004. */
export function snap(value: number, step: number, min: number): number {
  const decimals = Math.max(...[step, min].map((n) => (String(n).split('.')[1] ?? '').length));
  return Number((Math.round((value - min) / step) * step + min).toFixed(decimals));
}
