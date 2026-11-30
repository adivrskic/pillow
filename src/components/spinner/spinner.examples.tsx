import { Spinner, type SpinnerProps } from '../../index.ts';

export function Playground(props: Partial<SpinnerProps>) {
  return <Spinner {...props} />;
}

/** Three ways to wait. */
export function Variants() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 40 }}>
      <Spinner variant="orbit" />
      <Spinner variant="arc" tone="success" />
      <Spinner variant="pulse" tone="danger" />
    </div>
  );
}
