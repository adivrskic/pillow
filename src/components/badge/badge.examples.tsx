import { Badge, type BadgeProps } from '../../index.ts';

export function Playground(props: Partial<BadgeProps>) {
  return <Badge {...props} />;
}

/** Tones, with a dot or without. */
export function Tones() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      <Badge>Draft</Badge>
      <Badge tone="success" dot>Live</Badge>
      <Badge tone="warning" dot>Degraded</Badge>
      <Badge tone="danger" variant="solid">Failed</Badge>
      <Badge tone="accent" variant="solid">New</Badge>
      <Badge tone="info" variant="pressed">Beta</Badge>
    </div>
  );
}

/** Counts stop growing at `max`. */
export function Counts() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      <Badge count={3} />
      <Badge count={48} tone="accent" variant="solid" />
      <Badge count={1280} max={999} variant="pressed" />
    </div>
  );
}
