import { RadioGroup, type RadioGroupProps } from '../../index.ts';

export function Playground(props: Partial<RadioGroupProps>) {
  return (
    <RadioGroup
      defaultValue="standard"
      options={[
        { value: 'standard', label: 'Standard', description: 'Three to five days, free.' },
        { value: 'express', label: 'Express', description: 'Tomorrow before noon, $9.' },
        { value: 'pickup', label: 'Pick up', description: 'Ready in two hours.' },
      ]}
      {...props}
    />
  );
}

/** Short options can share a line. */
export function Horizontal() {
  return <RadioGroup label="Size" orientation="horizontal" options={['S', 'M', 'L', 'XL']} defaultValue="M" />;
}
