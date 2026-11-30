import { Badge, Button, Card, Contour, type CardProps } from '../../index.ts';

export function Playground(props: Partial<CardProps>) {
  return <Card style={{ maxWidth: 340 }} {...props} />;
}

/** Media goes to the top. A Contour makes a cover out of any seed. */
export function WithMedia() {
  return (
    <Card
      style={{ maxWidth: 340 }}
      media={<Contour seed="soft-dune-204" pattern="terrain" width={600} height={340} />}
      heading="North ridge trail"
      aside={<Badge variant="pressed">12 km</Badge>}
      text="Steep at first, then level along the crest with views on both sides."
      actions={<Button variant="solid">Start route</Button>}
    />
  );
}

/** With an href, the whole card is one link. */
export function AsLink() {
  return <Card href="#as-link" style={{ maxWidth: 340 }} heading="Read the guide" text="How light, depth and color work together." />;
}
