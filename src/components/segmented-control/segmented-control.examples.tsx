import { SegmentedControl, type SegmentedControlProps } from '../../index.ts';
import { Moon, Sun, Lightbulb } from '../../docs/icons.tsx';

export function Playground(props: Partial<SegmentedControlProps>) {
  return <SegmentedControl label="Range" options={['Day', 'Week', 'Month']} defaultValue="Week" {...props} />;
}

/** Icons with labels, or on their own. */
export function WithIcons() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
      <SegmentedControl
        label="Scene"
        options={[
          { value: 'day', label: 'Day', icon: <Sun /> },
          { value: 'reading', label: 'Reading', icon: <Lightbulb /> },
          { value: 'night', label: 'Night', icon: <Moon /> },
        ]}
      />
      <SegmentedControl
        label="Scheme"
        options={[
          { value: 'Light', icon: <Sun /> },
          { value: 'Dark', icon: <Moon /> },
        ]}
      />
    </div>
  );
}

/** Three sizes. */
export function Sizes() {
  return (
    <div style={{ display: 'grid', gap: 20, justifyItems: 'start' }}>
      <SegmentedControl size="sm" label="Units" options={['°C', '°F']} />
      <SegmentedControl label="Units" options={['Metric', 'Imperial']} />
      <SegmentedControl size="lg" label="Billing" options={['Monthly', 'Yearly']} />
    </div>
  );
}
