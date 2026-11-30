import { useState } from 'react';
import { Button, IconButton, Menu, type MenuProps } from '../../index.ts';
import { Copy, Ellipsis, Pencil, Share, Trash } from '../../docs/icons.tsx';

export function Playground(props: Partial<MenuProps>) {
  return (
    <Menu
      trigger={<Button>Project actions</Button>}
      items={[
        { label: 'Rename', icon: <Pencil />, detail: 'F2' },
        { label: 'Duplicate', icon: <Copy />, detail: 'Ctrl D' },
        { label: 'Share', icon: <Share /> },
        { label: 'Delete', icon: <Trash />, danger: true },
      ]}
      {...props}
    />
  );
}

/** Items can be checked, for options that stay on. */
export function Checked() {
  const [shown, setShown] = useState({ Grid: true, Rulers: false, Comments: true });
  return (
    <Menu
      label="View options"
      trigger={<IconButton label="View options" icon={<Ellipsis />} />}
      items={(Object.keys(shown) as (keyof typeof shown)[]).map((label) => ({
        label,
        checked: shown[label],
        onSelect: () => setShown({ ...shown, [label]: !shown[label] }),
      }))}
    />
  );
}
