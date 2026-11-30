import { Shape, type ShapeProps } from '../../index.ts';
import { Heart } from '../../docs/icons.tsx';

export function Playground(props: Partial<ShapeProps>) {
  return <Shape {...props} />;
}

/** Seven forms, all lit the same way. */
export function Kinds() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 36 }}>
      <Shape kind="circle" size={110} />
      <Shape kind="squircle" size={110} />
      <Shape kind="hexagon" size={110} />
      <Shape kind="flower" size={110} />
      <Shape kind="pill" size={110} />
      <Shape kind="blob" size={110} seed="mesa" />
    </div>
  );
}

/** Pressed forms are cut into the surface, and can hold an icon. */
export function Pressed() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 36 }}>
      <Shape kind="squircle" variant="pressed" size={120}>
        <Heart width={40} height={40} />
      </Shape>
      <Shape kind="flower" variant="convex" size={120} />
      <Shape kind="blob" variant="concave" size={120} seed={7} />
    </div>
  );
}
