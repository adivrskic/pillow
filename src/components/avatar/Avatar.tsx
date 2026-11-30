'use client';
import { forwardRef, useState, type HTMLAttributes } from 'react';
import { cx, vars } from '../../lib/utils.ts';

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  /** Who it is. Read out, and turned into initials when there's no picture. */
  name: string;
  /** The address of a picture. Falls back to initials if it doesn't load. */
  src?: string;
  /**
   * Diameter in pixels.
   * @default 44
   * @min 24
   * @max 160
   */
  size?: number;
  /** A dot that says whether they're around. Read out along with the name. */
  status?: 'online' | 'away' | 'offline';
  /** @default circle */
  shape?: 'circle' | 'square';
}

const initials = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] ?? '') + (words.length > 1 ? words[words.length - 1]![0]! : '')).toUpperCase();
};

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { name, src, size = 44, status, shape = 'circle', className, style, ...rest },
  ref,
) {
  const [failed, setFailed] = useState<string>();
  return (
    <span
      {...rest}
      ref={ref}
      role="img"
      aria-label={status ? `${name}, ${status}` : name}
      className={cx('pw-avatar', className)}
      data-shape={shape}
      style={{ ...vars({ '--size': `${size}px` }), ...style }}
    >
      {src && failed !== src ? (
        <img src={src} alt="" loading="lazy" decoding="async" onError={() => setFailed(src)} />
      ) : (
        <span aria-hidden="true">{initials(name)}</span>
      )}
      {status && <span className="pw-avatar-status" data-status={status} />}
    </span>
  );
});
