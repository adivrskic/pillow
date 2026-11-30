import { Tabs, TextField, Switch, type TabsProps } from '../../index.ts';

export function Playground(props: Partial<TabsProps>) {
  return (
    <Tabs
      label="Account"
      items={[
        { value: 'profile', label: 'Profile', content: <TextField label="Display name" defaultValue="Mara Ilves" /> },
        { value: 'alerts', label: 'Alerts', content: <Switch label="Email me about new sign-ins" defaultChecked /> },
        { value: 'billing', label: 'Billing', content: 'The next invoice is due on the first of the month.' },
      ]}
      {...props}
    />
  );
}

/** Upright, for settings with many sections. */
export function Vertical() {
  return (
    <Tabs
      label="Map layers"
      orientation="vertical"
      items={[
        { value: 'relief', label: 'Relief', content: 'Contour lines every five meters.' },
        { value: 'water', label: 'Water', content: 'Streams, wells and drainage.' },
        { value: 'soil', label: 'Soil', content: 'Samples from the spring survey.' },
      ]}
    />
  );
}
