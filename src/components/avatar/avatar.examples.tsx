import { Avatar, type AvatarProps } from '../../index.ts';

export function Playground(props: Partial<AvatarProps>) {
  return <Avatar name="Mara Ilves" {...props} />;
}

/** The status dot differs in shape as well as color. */
export function Status() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
      <Avatar name="Mara Ilves" size={56} status="online" />
      <Avatar name="Theo Brandt" size={56} status="away" />
      <Avatar name="Sana Qureshi" size={56} status="offline" />
      <Avatar name="Ines" size={56} shape="square" />
    </div>
  );
}
