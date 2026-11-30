import { useState } from 'react';
import { TextField, type TextFieldProps } from '../../index.ts';
import { Lock, Mail, Search } from '../../docs/icons.tsx';

export function Playground(props: Partial<TextFieldProps>) {
  return <TextField {...props} />;
}

/** Something before or after the text, and a button to empty it. */
export function Slots() {
  return (
    <div style={{ display: 'grid', gap: 24, width: '100%', maxWidth: 360 }}>
      <TextField label="Search" type="search" start={<Search />} placeholder="Albums, people, places" clearable defaultValue="Winter" />
      <TextField label="Email" type="email" start={<Mail />} autoComplete="email" />
      <TextField label="Weight" inputMode="decimal" end="kg" defaultValue="72" />
    </div>
  );
}

/** The error says what is wrong and how to fix it. */
export function Validation() {
  const [value, setValue] = useState('moss');
  return (
    <TextField
      label="Password"
      type="password"
      start={<Lock />}
      value={value}
      onValueChange={setValue}
      hint="That works."
      error={value.length < 10 ? `Add ${10 - value.length} more characters.` : undefined}
    />
  );
}

/** For longer text. */
export function Multiline() {
  return <TextField multiline rows={4} label="Notes" placeholder="What should the next person know?" />;
}
