import { useState } from 'react';
import { IconButton, type IconButtonProps } from '../../index.ts';
import { Bell, Heart, Pause, Play, Plus, Settings, SkipBack, SkipForward } from '../../docs/icons.tsx';

const row = { display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center' } as const;

export function Playground(props: Partial<IconButtonProps>) {
  return <IconButton label="Add to favorites" icon={<Heart />} {...props} />;
}

/** Four looks, in a circle or a soft square. */
export function Variants() {
  return (
    <div style={row}>
      <IconButton label="Notifications" icon={<Bell />} />
      <IconButton label="Settings" icon={<Settings />} variant="pressed" />
      <IconButton label="Add" icon={<Plus />} variant="solid" tone="accent" />
      <IconButton label="Like" icon={<Heart />} variant="quiet" />
      <IconButton label="Settings" icon={<Settings />} shape="square" />
    </div>
  );
}

/** A player, with a play button that changes its name along with its icon. */
export function Player() {
  const [playing, setPlaying] = useState(false);
  return (
    <div style={row}>
      <IconButton label="Previous" icon={<SkipBack />} />
      <IconButton
        size="lg"
        variant="solid"
        tone="accent"
        label={playing ? 'Pause' : 'Play'}
        icon={playing ? <Pause /> : <Play />}
        onClick={() => setPlaying(!playing)}
      />
      <IconButton label="Next" icon={<SkipForward />} />
    </div>
  );
}
