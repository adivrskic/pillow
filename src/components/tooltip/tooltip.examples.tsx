import { IconButton, Tooltip, type TooltipProps } from '../../index.ts';
import { Copy, Share, Star } from '../../docs/icons.tsx';

export function Playground(props: Partial<TooltipProps>) {
  return (
    <Tooltip content="Copies the link to this page" {...props}>
      <IconButton label="Copy link" icon={<Copy />} />
    </Tooltip>
  );
}

/** On any side. It moves to the other one when there is no room. */
export function Sides() {
  return (
    <div style={{ display: 'flex', gap: 24 }}>
      <Tooltip content="Above" side="top"><IconButton label="Star" icon={<Star />} /></Tooltip>
      <Tooltip content="To the right" side="right"><IconButton label="Share" icon={<Share />} /></Tooltip>
      <Tooltip content="Below" side="bottom"><IconButton label="Copy" icon={<Copy />} /></Tooltip>
    </div>
  );
}
