import { forwardRef, type ButtonHTMLAttributes, type ReactElement, type ReactNode } from 'react';
import { cx, renderAs, type Size, type Tone } from '../../lib/utils.ts';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * Raised for most actions, solid for the main one, quiet for the rest.
   * @default raised
   */
  variant?: 'raised' | 'solid' | 'quiet';
  /**
   * What the action means.
   * @default neutral
   */
  tone?: Tone;
  /** @default md */
  size?: Size;
  /** Rounded to the ends. */
  pill?: boolean;
  /** Takes the full width of its container. */
  block?: boolean;
  disabled?: boolean;
  /** Shows a spinner and refuses clicks, without changing the width. */
  loading?: boolean;
  /** Makes it a toggle and says whether it's on. */
  pressed?: boolean;
  /** An icon before the label. */
  icon?: ReactNode;
  /** An icon after the label. */
  iconEnd?: ReactNode;
  /** Makes it a link. */
  href?: string;
  /** Renders another element with the button's looks, such as a router link. */
  render?: ReactElement;
  /** What the button does, as a verb. */
  children?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'raised',
    tone = 'neutral',
    size = 'md',
    pill,
    block,
    loading = false,
    pressed,
    icon,
    iconEnd,
    href,
    render,
    className,
    children,
    disabled,
    type = 'button',
    onClick,
    ...rest
  },
  ref,
) {
  const off = disabled || loading;
  const link = href !== undefined || render !== undefined;
  return renderAs(render, href !== undefined ? 'a' : 'button', {
    ...rest,
    ref,
    // A link can't be disabled, so a disabled one loses its address instead.
    ...(link
      ? { href: off ? undefined : href, 'aria-disabled': off || undefined }
      : { type, disabled, 'aria-disabled': loading || undefined }),
    onClick: off
      ? (event: { preventDefault(): void }) => event.preventDefault()
      : onClick,
    'aria-pressed': pressed,
    'aria-busy': loading || undefined,
    className: cx('pw-button', 'pw-control', className),
    'data-variant': variant,
    'data-tone': tone,
    'data-size': size,
    'data-pill': pill ? '' : undefined,
    'data-block': block ? '' : undefined,
    children: (
      <>
        {loading && (
          <span className="pw-button-busy" aria-hidden="true">
            <span className="pw-button-spin" />
          </span>
        )}
        {icon && <span className="pw-button-icon">{icon}</span>}
        {children !== undefined && <span className="pw-button-label">{children}</span>}
        {iconEnd && <span className="pw-button-icon">{iconEnd}</span>}
      </>
    ),
  });
});
