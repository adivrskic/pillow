import { Meter, type MeterProps } from '../../index.ts';

export function Playground(props: Partial<MeterProps>) {
  return <Meter label="Relax" {...props} />;
}

/** Side by side, each with its own color and its value written out. */
export function Group() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 28 }}>
      <Meter label="Relax" value={82} colors={['#6f86f5', '#9fb0ff']} glow />
      <Meter label="Cardio" value={0} />
      <Meter label="Strength" value={54} colors={['#a155ee', '#c98fff']} glow />
      <Meter label="Stretch" value={91} colors={['#d557cf', '#f08fdd']} glow />
    </div>
  );
}
