import { useState } from 'react';
import { Button, type ButtonProps } from '../../index.ts';
import { Heart, Plus, Share } from '../../docs/icons.tsx';

const row = { display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center' } as const;

export function Playground(props: Partial<ButtonProps>) {
  return <Button {...props} />;
}

/** Raised for most actions, solid for the main one, quiet for the rest. */
export function Variants() {
  return (
    <div style={row}>
      <Button variant="solid">Publish</Button>
      <Button variant="solid" tone="accent">Publish</Button>
      <Button>Save draft</Button>
      <Button variant="quiet">Cancel</Button>
    </div>
  );
}

/** Tones say what an action means. */
export function Tones() {
  return (
    <div style={row}>
      <Button tone="accent">Invite</Button>
      <Button tone="success">Approve</Button>
      <Button tone="warning">Pause</Button>
      <Button tone="danger">Delete</Button>
      <Button tone="danger" variant="solid">Delete</Button>
    </div>
  );
}

/** Icons go before or after the label. */
export function WithIcons() {
  return (
    <div style={row}>
      <Button icon={<Plus />}>New album</Button>
      <Button iconEnd={<Share />} pill>Share</Button>
      <Button size="sm" icon={<Heart />}>Like</Button>
      <Button size="lg" variant="solid">Get started</Button>
    </div>
  );
}

/** While it works, the button keeps its width and refuses clicks. */
export function Loading() {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant="solid"
      loading={busy}
      onClick={() => {
        setBusy(true);
        setTimeout(() => setBusy(false), 2000);
      }}
    >
      Save changes
    </Button>
  );
}

/** With `pressed`, it stays down like a switch. */
export function Toggle() {
  const [on, setOn] = useState(true);
  return (
    <Button pressed={on} onClick={() => setOn(!on)}>
      {on ? 'Following' : 'Follow'}
    </Button>
  );
}
