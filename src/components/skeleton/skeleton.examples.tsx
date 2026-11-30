import { Card, Skeleton, type SkeletonProps } from '../../index.ts';

export function Playground(props: Partial<SkeletonProps>) {
  return <Skeleton style={{ maxWidth: 360 }} {...props} />;
}

/** The same size as what it stands in for, so nothing moves. */
export function InACard() {
  return (
    <Card aria-busy="true" style={{ width: '100%', maxWidth: 320 }} media={<Skeleton shape="block" height={160} />}>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <Skeleton shape="circle" width={44} />
        <Skeleton lines={2} style={{ flex: 1 }} />
      </div>
    </Card>
  );
}
