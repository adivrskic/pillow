import { useState } from 'react';
import { Avatar, Chip, type ChipProps } from '../../index.ts';

export function Playground(props: Partial<ChipProps>) {
  return <Chip {...props} />;
}

/** Filters that stay down while they apply. */
export function Filters() {
  const [on, setOn] = useState(['Quiet']);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {['Quiet', 'Outdoors', 'Wi-Fi', 'Step-free'].map((name) => (
        <Chip key={name} selected={on.includes(name)} onClick={() => setOn(on.includes(name) ? on.filter((n) => n !== name) : [...on, name])}>
          {name}
        </Chip>
      ))}
    </div>
  );
}

/** Values that can be taken away. */
export function Removable() {
  const [people, setPeople] = useState(['Mara Ilves', 'Theo Brandt', 'Sana Qureshi']);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {people.map((name) => (
        <Chip key={name} icon={<Avatar name={name} size={24} />} onRemove={() => setPeople(people.filter((p) => p !== name))}>
          {name}
        </Chip>
      ))}
    </div>
  );
}
