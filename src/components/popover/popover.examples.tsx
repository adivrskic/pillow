import { Button, Popover, Slider, Switch, type PopoverProps } from '../../index.ts';

export function Playground(props: Partial<PopoverProps>) {
  return (
    <Popover label="Display settings" trigger={<Button>Display</Button>} {...props}>
      <div style={{ display: 'grid', gap: 20, width: 240 }}>
        <Slider label="Brightness" defaultValue={70} showValue />
        <Switch labelSide="start" label="Night light" />
      </div>
    </Popover>
  );
}

/** Children can be a function that receives `close`. */
export function WithClose() {
  return (
    <Popover label="Confirm" trigger={<Button tone="danger">Clear history</Button>}>
      {(close) => (
        <div style={{ display: 'grid', gap: 14, maxWidth: 240 }}>
          <span>This removes 214 entries and can’t be undone.</span>
          <Button size="sm" variant="solid" tone="danger" onClick={close}>Clear history</Button>
        </div>
      )}
    </Popover>
  );
}
