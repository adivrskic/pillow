import { Select, type SelectProps } from '../../index.ts';

const zones = ['Lisbon', 'London', 'Sarajevo', 'Athens', 'Nairobi', 'Tokyo', 'Auckland'];

export function Playground(props: Partial<SelectProps>) {
  return <Select options={zones} {...props} />;
}

/** Options can have a label that differs from the value, and can be unavailable. */
export function Options() {
  return (
    <Select
      label="Plan"
      defaultValue="team"
      options={[
        { value: 'solo', label: 'Solo, 1 seat' },
        { value: 'team', label: 'Team, up to 10 seats' },
        { value: 'campus', label: 'Campus, not available here', disabled: true },
      ]}
    />
  );
}

/** Three sizes. */
export function Sizes() {
  return (
    <div style={{ display: 'grid', gap: 20, width: '100%', maxWidth: 280 }}>
      <Select size="sm" aria-label="City, small" options={zones} />
      <Select aria-label="City, medium" options={zones} />
      <Select size="lg" aria-label="City, large" options={zones} />
    </div>
  );
}
