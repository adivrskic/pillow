import { useState } from 'react';
import { Dial, Surface, Theme, type DialProps } from '../../index.ts';

export function Playground(props: Partial<DialProps>) {
  return <Dial label="Temperature" defaultValue={21} format={(v) => `${v}°`} {...props} />;
}

/** Endless dials turn all the way round. This one moves the light. */
export function MoveTheLight() {
  const [light, setLight] = useState(-45);
  return (
    <Theme light={light} style={{ background: 'none', display: 'flex', flexWrap: 'wrap', gap: 48, alignItems: 'center' }}>
      <Dial endless label="Light" min={-180} max={180} value={light} onValueChange={setLight} format={(v) => `${v}°`} />
      <Surface padding="lg">Watch the shadow.</Surface>
    </Theme>
  );
}

/** Sizes are in pixels. */
export function Sizes() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 36, alignItems: 'end' }}>
      <Dial label="Bass" size={76} defaultValue={40} />
      <Dial label="Mid" size={76} defaultValue={55} />
      <Dial label="Treble" size={76} defaultValue={70} />
      <Dial label="Volume" size={150} defaultValue={62} />
    </div>
  );
}
