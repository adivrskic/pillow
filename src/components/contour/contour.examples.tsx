import { useState } from 'react';
import { Button, Contour, type ContourProps } from '../../index.ts';
import { randomSeed } from '../../contour/index.ts';

export function Playground(props: Partial<ContourProps>) {
  return <Contour style={{ width: '100%' }} {...props} />;
}

/** Every seed draws something new, and the same seed always draws it again. */
export function Random() {
  const [seed, setSeed] = useState('quiet-mesa-512');
  return (
    <div style={{ display: 'grid', gap: 20, width: '100%' }}>
      <Contour seed={seed} pattern="terrain" width={1200} height={520} />
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <Button onClick={() => setSeed(randomSeed())}>Draw another</Button>
        <code>{seed}</code>
      </div>
    </div>
  );
}

/** Six presets to start from. */
export function Patterns() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 24, width: '100%' }}>
      <Contour pattern="islands" seed="reef" width={600} height={400} />
      <Contour pattern="terrain" seed="mesa" width={600} height={400} />
      <Contour pattern="ripples" seed="cove" width={600} height={400} />
      <Contour pattern="ridges" seed="ridge" detail={0} soft={2.6} depth={1.6} width={600} height={400} />
      <Contour pattern="dunes" seed="dune" soft={2} depth={1.4} width={600} height={400} />
      <Contour pattern="pebbles" seed="shoal" mode="raised" levels={3} width={600} height={400} />
    </div>
  );
}

/** Contours nested inside an outline of your own. Points run from 0 to 1. */
export function CustomOutline() {
  const outline = Array.from({ length: 90 }, (_, i) => {
    const t = (i / 90) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    return [0.5 + x / 44, 0.47 - y / 38] as const;
  });
  return <Contour outline={outline} levels={6} mode="raised" width={700} height={600} style={{ width: 'min(100%, 420px)' }} />;
}

const saddle = (x: number, y: number) => Math.sin(x * 3) * Math.cos(y * 3) + x * 0.4;

/** Any function of x and y can be the terrain. Keep it outside the component so it is only drawn once. */
export function CustomField() {
  return <Contour field={saddle} levels={7} width={1200} height={520} style={{ width: '100%' }} />;
}

/** Children sit on top, so it works as a hero or a cover. */
export function AsBackdrop() {
  return (
    <Contour pattern="ripples" seed="still-cove-311" levels={6} style={{ width: '100%' }}>
      <div style={{ padding: 'clamp(28px, 6vw, 64px)' }}>
        <p style={{ margin: 0, fontSize: 28, maxWidth: '14ch', lineHeight: 1.2 }}>Survey the land before you build.</p>
      </div>
    </Contour>
  );
}
