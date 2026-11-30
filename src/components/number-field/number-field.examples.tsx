import { NumberField, type NumberFieldProps } from '../../index.ts';

export function Playground(props: Partial<NumberFieldProps>) {
  return <NumberField defaultValue={2} {...props} />;
}

/** Steps can be fractions, and a unit makes the number clear. */
export function Units() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 28 }}>
      <div><NumberField label="Dose" defaultValue={2.5} min={0} max={10} step={0.5} unit="ml" /></div>
      <div><NumberField label="Rest" defaultValue={90} min={0} max={300} step={15} unit="s" /></div>
    </div>
  );
}
