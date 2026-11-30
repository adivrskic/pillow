import { useState } from 'react';
import { Checkbox, type CheckboxProps } from '../../index.ts';

export function Playground(props: Partial<CheckboxProps>) {
  return <Checkbox defaultChecked {...props} />;
}

/** The one on top covers the rest, and shows when only some are checked. */
export function SelectAll() {
  const all = ['Photos', 'Videos', 'Documents'];
  const [picked, setPicked] = useState(['Photos']);
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <Checkbox
        label="Back up everything"
        checked={picked.length === all.length}
        indeterminate={picked.length > 0 && picked.length < all.length}
        onCheckedChange={(on) => setPicked(on ? all : [])}
      />
      <div style={{ display: 'grid', gap: 14, paddingInlineStart: 36 }}>
        {all.map((name) => (
          <Checkbox
            key={name}
            label={name}
            checked={picked.includes(name)}
            onCheckedChange={(on) => setPicked(on ? [...picked, name] : picked.filter((p) => p !== name))}
          />
        ))}
      </div>
    </div>
  );
}
