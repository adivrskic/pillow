import { useState } from 'react';
import { Button, Dialog, TextField, type DialogProps } from '../../index.ts';

export function Playground(props: Partial<DialogProps>) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Delete album</Button>
      <Dialog
        heading="Delete this album?"
        actions={
          <>
            <Button variant="quiet" onClick={close}>Keep album</Button>
            <Button variant="solid" tone="danger" onClick={close}>Delete album</Button>
          </>
        }
        {...props}
        open={open}
        onClose={close}
      />
    </>
  );
}

/** A short form. It ignores clicks outside, so nothing typed is lost. */
export function WithForm() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button variant="solid" onClick={() => setOpen(true)}>Invite someone</Button>
      <Dialog
        persistent
        open={open}
        onClose={close}
        heading="Invite someone"
        description="They get a link by email that works for seven days."
        actions={<Button variant="solid" onClick={close}>Send invite</Button>}
      >
        <TextField block type="email" label="Email" autoComplete="off" />
      </Dialog>
    </>
  );
}
