import { Button, Toast, Toaster, toast, type ToastProps } from '../../index.ts';

export function Playground(props: Partial<ToastProps>) {
  return <Toast title="Saved to your library" {...props} />;
}

/** Call `toast()` from anywhere, with a way to undo. */
export function Trigger() {
  return (
    <>
      <Button onClick={() => toast('Photo moved to trash', { action: { label: 'Undo', onClick: () => toast('Photo restored', { tone: 'success' }) } })}>
        Delete photo
      </Button>
      <Toaster />
    </>
  );
}

/** Using the same id replaces a message in place. */
export function Replace() {
  return (
    <Button
      onClick={() => {
        toast('Saving', { id: 'save', tone: 'info', duration: 0 });
        setTimeout(() => toast('Saved', { id: 'save', tone: 'success' }), 1400);
      }}
    >
      Save changes
    </Button>
  );
}
