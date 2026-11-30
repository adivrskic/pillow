import { useState } from 'react';
import { Dock, type DockProps } from '../../index.ts';
import { ChartColumn, Dumbbell, House, User } from '../../docs/icons.tsx';

export function Playground(props: Partial<DockProps>) {
  const [at, setAt] = useState('Home');
  const places = { Home: <House />, Training: <Dumbbell />, Statistics: <ChartColumn />, Profile: <User /> };
  return (
    <Dock
      items={Object.entries(places).map(([label, icon]) => ({ label, icon, current: at === label, onClick: () => setAt(label) }))}
      {...props}
    />
  );
}

/** Counts sit on the corner and are read out with the name. */
export function WithCounts() {
  return (
    <Dock
      showLabels
      label="Fitness"
      items={[
        { label: 'Home', icon: <House />, current: true, href: '#home' },
        { label: 'Training', icon: <Dumbbell />, href: '#training' },
        { label: 'Statistics', icon: <ChartColumn />, badge: 4, href: '#statistics' },
      ]}
    />
  );
}
