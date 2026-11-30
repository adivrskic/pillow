import { List, Switch, type SwitchProps } from '../../index.ts';

export function Playground(props: Partial<SwitchProps>) {
  return <Switch defaultChecked {...props} />;
}

/** Three sizes. */
export function Sizes() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 32, alignItems: 'center' }}>
      <Switch size="sm" label="Small" defaultChecked />
      <Switch label="Medium" defaultChecked />
      <Switch size="lg" label="Large" defaultChecked />
      <Switch label="Unavailable" disabled />
    </div>
  );
}

/** In a list, the label goes first and the switch to the end. */
export function Settings() {
  return (
    <List
      label="Notifications"
      style={{ width: '100%', maxWidth: 400 }}
      items={[
        { title: <Switch labelSide="start" label="Messages" description="From people you follow" defaultChecked /> },
        { title: <Switch labelSide="start" label="Reminders" description="An hour before they’re due" /> },
      ]}
    />
  );
}
