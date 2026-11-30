import { Ring, type RingProps } from '../../index.ts';

export function Playground(props: Partial<RingProps>) {
  return <Ring label="Weekly goal" {...props} />;
}

/** Any content fits in the middle. */
export function Content() {
  return (
    <Ring label="Steps today" value={6840} max={10000} size={210} thickness={0.2} tone="success" glow>
      <span style={{ display: 'grid' }}>
        6,840
        <span style={{ fontSize: 14, opacity: 0.75 }}>of 10,000</span>
      </span>
    </Ring>
  );
}

/** A color of its own, for a set that people tell apart. */
export function Colors() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 32 }}>
      <Ring label="Move" value={73} size={130} colors={['#b46bea', '#6a41d8']} glow />
      <Ring label="Exercise" value={45} size={130} colors={['#6f86f5', '#9fb0ff']} glow />
      <Ring label="Stand" value={88} size={130} colors={['#d557cf', '#f08fdd']} glow />
    </div>
  );
}
