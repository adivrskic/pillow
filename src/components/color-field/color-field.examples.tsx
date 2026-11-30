import { useState } from 'react';
import { ColorField, Surface, Theme, type ColorFieldProps } from '../../index.ts';

export function Playground(props: Partial<ColorFieldProps>) {
  return <ColorField defaultValue="#6a41d8" {...props} />;
}

/** Tied to a Theme, it recolors a whole section as you pick. */
export function LiveTheme() {
  const [base, setBase] = useState('#efe4f6');
  return (
    <div style={{ display: 'grid', gap: 20, width: '100%', maxWidth: 320 }}>
      <ColorField label="Base" value={base} onValueChange={setBase} />
      <Theme base={base} style={{ padding: 28, borderRadius: 24 }}>
        <Surface>The material follows.</Surface>
      </Theme>
    </div>
  );
}
