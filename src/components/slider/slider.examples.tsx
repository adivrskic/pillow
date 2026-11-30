import { Slider, type SliderProps } from '../../index.ts';

export function Playground(props: Partial<SliderProps>) {
  return <Slider defaultValue={64} {...props} />;
}

/** `format` writes the value, on screen and for screen readers. */
export function Formatted() {
  return (
    <div style={{ display: 'grid', gap: 28, width: '100%', maxWidth: 360 }}>
      <Slider label="Sleep timer" min={5} max={90} step={5} defaultValue={30} showValue format={(v) => `${v} min`} />
      <Slider label="Budget" min={200} max={2000} step={50} defaultValue={850} showValue format={(v) => `$${v.toLocaleString('en-US')}`} glow />
    </div>
  );
}
