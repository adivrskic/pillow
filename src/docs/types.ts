export type Category = 'Surfaces' | 'Actions' | 'Inputs' | 'Display' | 'Navigation' | 'Overlays' | 'Feedback';

/** What a person writes about a component. Everything else is read from its source. */
export interface ComponentNotes {
  /** The exported name. */
  name: string;
  slug: string;
  category: Category;
  /** One sentence that says what it's for. */
  summary: string;
  /** Other names people search for. */
  keywords: string[];
  /** When to use it, and what to use in its place when it doesn't fit. */
  guidance: string[];
  /** What it does for the keyboard and for screen readers. */
  accessibility: string[];
  keyboard?: [keys: string, does: string][];
  related: string[];
  /** Values the playground starts with. `children` is text. */
  playground?: Record<string, unknown>;
  /** Other exports that belong to it. */
  also?: string[];
  since: '1.0' | '1.3' | '1.6' | '2.0';
}

export interface PropInfo {
  name: string;
  /** The type as written, with unions spelled out. */
  type: string;
  description: string;
  required: boolean;
  default?: string;
  control: 'select' | 'boolean' | 'number' | 'text' | 'color' | 'none';
  options?: string[];
  min?: number;
  max?: number;
  step?: number;
}

export interface ExampleInfo {
  id: string;
  title: string;
  description: string;
  code: string;
}

export interface ComponentInfo extends ComponentNotes {
  props: PropInfo[];
  /** Which element's attributes it also accepts. */
  inherits?: string;
  examples: ExampleInfo[];
  /** The playground's source, with {...props} where the current values go. */
  playgroundSource: string;
  /** Types the props refer to. */
  types: { name: string; code: string }[];
}

export interface Manifest {
  name: string;
  version: string;
  homepage: string;
  components: ComponentInfo[];
  tokens: { name: string; default: string; description: string }[];
}
