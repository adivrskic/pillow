import { Progress, type ProgressProps } from '../../index.ts';

export function Playground(props: Partial<ProgressProps>) {
  return <Progress label="Uploading" style={{ maxWidth: 400 }} {...props} />;
}

/** Without a value, it shows that something is happening. */
export function Indeterminate() {
  return <Progress label="Looking for devices" showLabel style={{ maxWidth: 400 }} />;
}

/** Tones for how it is going. */
export function Tones() {
  return (
    <div style={{ display: 'grid', gap: 24, width: '100%', maxWidth: 400 }}>
      <Progress label="Storage" value={38} tone="success" showLabel />
      <Progress label="Memory" value={74} tone="warning" showLabel />
      <Progress label="Processor" value={93} tone="danger" showLabel glow />
    </div>
  );
}
