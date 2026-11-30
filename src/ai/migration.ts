/** What changed between version 1 and 2, in a form that people, the checker and the MCP server share. */
export interface MigrationRule {
  component: string;
  /** The v1 prop or value. */
  from: string;
  /** What to write in its place. */
  to: string;
}

export const MIGRATION: MigrationRule[] = [
  { component: '*', from: 'bgColor', to: 'Wrap the area in <Theme base="#…">, or set --pw-base in CSS.' },
  { component: '*', from: 'textColor', to: 'Remove it. Text color is worked out from the base, and tone="accent" uses the accent.' },
  { component: 'Alert', from: 'severity', to: 'tone. "error" is now "danger".' },
  { component: 'Alert', from: 'label', to: 'children' },
  { component: 'Alert', from: 'inline', to: 'Remove it. The layout adapts by itself.' },
  { component: 'Badge', from: 'label', to: 'children for text, or count for a number.' },
  { component: 'Button', from: 'label', to: 'children' },
  { component: 'Button', from: 'role', to: 'Remove it. A button already has its role.' },
  { component: 'Card', from: 'imageSrc', to: 'media={<img src="…" alt="…" />}' },
  { component: 'Card', from: 'imageAlt', to: 'The alt of the image inside media.' },
  { component: 'Card', from: 'textAlign', to: 'align ("start" or "center").' },
  { component: 'Chip', from: 'label', to: 'children' },
  { component: 'Container', from: 'Container', to: 'Surface, with your own flex or grid styles for direction and alignment.' },
  { component: 'List', from: 'listItems', to: 'items' },
  { component: 'List', from: 'header', to: 'A heading of your own above the list.' },
  { component: 'Shape', from: 'round', to: 'kind="circle"' },
  { component: 'Shape', from: 'animate', to: 'spin' },
  { component: 'Shape', from: 'width', to: 'size' },
  { component: 'Shape', from: 'height', to: 'size' },
  { component: 'Spinner', from: 'complete', to: 'Render the Spinner only while you wait.' },
  { component: 'Spinner', from: 'spinColor', to: 'tone' },
  { component: 'Switch', from: 'onChange', to: 'onCheckedChange, which receives the new state. onChange still receives the event.' },
  { component: 'TextField', from: 'title', to: 'label' },
  { component: 'TextField', from: 'content', to: 'defaultValue, or value with onValueChange.' },
  { component: 'TextField', from: 'onTextChange', to: 'onValueChange' },
  { component: '*', from: 'variant="flat"', to: 'variant="raised", which is the default, so it can be left out.' },
];
