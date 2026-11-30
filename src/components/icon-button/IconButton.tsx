import { forwardRef, type ButtonHTMLAttributes, type ReactElement, type ReactNode } from 'react';
import { cx, renderAs, type Size, type Tone } from '../../lib/utils.ts';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** What the button does. Read out by screen readers and shown as a tooltip. */
  label: string;
  /** The icon to show. */
  icon: ReactNode;
  /** @default raised */
  variant?: 'raised' | 'solid' | 'quiet' | 'pressed';
  /** @default neutral */
  tone?: Tone;
  /** @default md */
  size?: Size;
  /** @default circle */
  shape?: 'circle' | 'square';
  /** Makes it a toggle and says whether it's on. */
  pressed?: boolean;
  disabled?: boolean;
  /** Makes it a link. */
  href?: string;
  /** Renders another element with the button's looks, such as a router link. */
  render?: ReactElement;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  {
    label,
    icon,
    variant = 'raised',
    tone = 'neutral',
    size = 'md',
    shape = 'circle',
    pressed,
    href,
    render,
    className,
    type = 'button',
    title = label,
    ...rest
  },
  ref,
) {
  return renderAs(render, href !== undefined ? 'a' : 'button', {
    ...rest,
    ref,
    ...(href !== undefined || render ? { href } : { type }),
    title,
    'aria-label': label,
    'aria-pressed': pressed,
    className: cx('pw-button', 'pw-icon-button', 'pw-control', className),
    'data-variant': variant,
    'data-tone': tone,
    'data-size': size,
    'data-shape': shape,
    children: <span className="pw-button-icon">{icon}</span>,
  });
});
