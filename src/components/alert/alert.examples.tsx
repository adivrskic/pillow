import { useState } from 'react';
import { Alert, Button, type AlertProps } from '../../index.ts';

export function Playground(props: Partial<AlertProps>) {
  return <Alert style={{ maxWidth: 480 }} {...props} />;
}

/** Four kinds, each with its own icon. */
export function Tones() {
  return (
    <div style={{ display: 'grid', gap: 22, width: '100%', maxWidth: 520 }}>
      <Alert tone="info" heading="Maintenance on Sunday">The map is read-only from 02:00 to 03:00.</Alert>
      <Alert tone="success" heading="Survey saved">All 214 points were stored.</Alert>
      <Alert tone="warning" heading="Low battery">About 20 minutes of flight are left.</Alert>
      <Alert tone="danger" heading="Upload stopped">The connection dropped. Nothing was lost, and you can resume it.</Alert>
    </div>
  );
}

/** With actions and a way to close it. */
export function Dismissible() {
  const [shown, setShown] = useState(true);
  if (!shown) return <Button onClick={() => setShown(true)}>Show it again</Button>;
  return (
    <Alert
      variant="pressed"
      heading="Try the new editor"
      style={{ maxWidth: 480 }}
      onClose={() => setShown(false)}
      actions={<Button size="sm">Open editor</Button>}
    >
      Your drafts open in it as they are.
    </Alert>
  );
}
