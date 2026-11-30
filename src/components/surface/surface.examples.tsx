import { Surface, type SurfaceProps } from '../../index.ts';

export function Playground(props: Partial<SurfaceProps>) {
  return <Surface {...props} />;
}

/** Raised and pressed are level. Convex and concave curve with the light. */
export function Variants() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 28, width: '100%' }}>
      <Surface variant="raised">Raised</Surface>
      <Surface variant="pressed">Pressed</Surface>
      <Surface variant="convex">Convex</Surface>
      <Surface variant="concave">Concave</Surface>
    </div>
  );
}

/** Three distances from the page. */
export function Elevation() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 48 }}>
      <Surface elevation={1}>Level 1</Surface>
      <Surface elevation={2}>Level 2</Surface>
      <Surface elevation={3}>Level 3</Surface>
    </div>
  );
}
