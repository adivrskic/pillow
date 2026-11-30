import { Kbd, type KbdProps } from '../../index.ts';

export function Playground(props: Partial<KbdProps>) {
  return <Kbd {...props} />;
}

/** One Kbd for each key. */
export function Combination() {
  return (
    <p style={{ margin: 0 }}>
      Press <Kbd>Ctrl</Kbd> <Kbd>K</Kbd> to search.
    </p>
  );
}
