import { useState } from 'react';
import { Avatar, Badge, List, type ListProps } from '../../index.ts';
import { Bell, Lock, User } from '../../docs/icons.tsx';

export function Playground(props: Partial<ListProps>) {
  return (
    <List
      style={{ width: '100%', maxWidth: 380 }}
      items={[
        { title: 'Walkouts', text: '0:40' },
        { title: 'Twist', text: '0:40' },
        { title: 'Deadlifts', text: '1:10' },
      ]}
      {...props}
    />
  );
}

/** Room for a picture before the text and a detail after it. */
export function People() {
  return (
    <List
      label="Team"
      style={{ width: '100%', maxWidth: 400 }}
      items={[
        { start: <Avatar name="Mara Ilves" status="online" />, title: 'Mara Ilves', text: 'Field survey', end: <Badge tone="success">Owner</Badge> },
        { start: <Avatar name="Theo Brandt" status="away" />, title: 'Theo Brandt', text: 'Cartography', end: 'Tallinn' },
      ]}
    />
  );
}

/** Rows with onClick are buttons, and the current one is pressed in. */
export function Selectable() {
  const [at, setAt] = useState('Account');
  const rows = { Account: <User />, Notifications: <Bell />, Privacy: <Lock /> };
  return (
    <List
      variant="separate"
      label="Settings"
      style={{ width: '100%', maxWidth: 340 }}
      items={Object.entries(rows).map(([title, start]) => ({ title, start, current: at === title, onClick: () => setAt(title) }))}
    />
  );
}
