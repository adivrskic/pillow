import { useState } from 'react';
import { Button, CommandMenu, type CommandMenuProps } from '../../index.ts';
import { Calendar, Plus, Settings, Share } from '../../docs/icons.tsx';

const items = [
  { id: 'new', title: 'New survey', group: 'Create', icon: <Plus />, keywords: ['add', 'create'] },
  { id: 'share', title: 'Share this map', group: 'Create', icon: <Share />, keywords: ['send', 'invite'] },
  { id: 'plan', title: 'Plan a visit', group: 'Go to', icon: <Calendar />, keywords: ['calendar', 'schedule'] },
  { id: 'prefs', title: 'Settings', group: 'Go to', icon: <Settings />, keywords: ['preferences', 'account'] },
];

export function Playground(props: Partial<CommandMenuProps>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Search actions</Button>
      <CommandMenu items={items} {...props} open={open} onOpenChange={setOpen} />
    </>
  );
}
