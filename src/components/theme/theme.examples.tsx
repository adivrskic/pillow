import { Button, Dial, Surface, Switch, Theme, type ThemeProps } from '../../index.ts';

export function Playground(props: Partial<ThemeProps>) {
  return (
    <Theme style={{ padding: 40, borderRadius: 28, display: 'flex', flexWrap: 'wrap', gap: 32, alignItems: 'center' }} {...props}>
      <Dial label="Level" size={120} />
      <div style={{ display: 'grid', gap: 18 }}>
        <Switch label="Follow the sun" defaultChecked />
        <Button variant="solid" tone="accent">Apply</Button>
      </div>
    </Theme>
  );
}

/** Any base color works. The shadows, the text and the scheme follow it. */
export function Bases() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, width: '100%' }}>
      {['#efe4f6', '#e1e3f8', '#f4e4f1', '#28233f'].map((base) => (
        <Theme key={base} base={base} style={{ padding: 28, borderRadius: 24 }}>
          <Surface>{base}</Surface>
        </Theme>
      ))}
    </div>
  );
}

/** The same parts with the light moved. */
export function LightDirection() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 40 }}>
      {[-45, 0, 45, 180].map((light) => (
        <Theme key={light} light={light} style={{ background: 'none' }}>
          <Surface>{light}°</Surface>
        </Theme>
      ))}
    </div>
  );
}
