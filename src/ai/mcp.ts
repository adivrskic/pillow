import { manifest as ownManifest } from './manifest.data.ts';
import type { Manifest } from '../docs/types.ts';
import { componentMarkdown, llmsFull, llmsTxt, migrationMarkdown } from './markdown.ts';
import { createServer } from './server.ts';
import { createTools, VIEW_URI } from './tools.ts';
import { previewHtml } from './view.ts';

export interface PillowMcpOptions {
  /** Web origins that may call it from a browser. Pages on this computer always may. */
  origins?: readonly string[];
  manifest?: Manifest;
}

/**
 * The Pillow MCP server. `handle` takes a web Request and gives back a Response, so it fits any host that
 * speaks fetch. `reply` takes one parsed message, for stdio. It only reads what ships with the package: it
 * stores nothing, fetches nothing and needs no sign-in.
 */
export function createPillowMcp({ origins, manifest = ownManifest }: PillowMcpOptions = {}) {
  return createServer({
    name: 'pillow-ui',
    title: 'Pillow UI',
    version: manifest.version,
    websiteUrl: manifest.homepage,
    ...(origins ? { origins } : {}),
    instructions: [
      'Pillow UI is a neumorphic React component library. Its props differ from other libraries, so look components up instead of guessing.',
      'Building a screen: get_started once, list_components to choose, get_component for each one you use, then check_usage on what you wrote.',
      'Colors are never props. Use create_theme, which also checks contrast, and tell the person when a check fails.',
      'For hero art or backgrounds, use create_contour. Keep the seed so the drawing can be made again.',
      'Everything is read-only, free and runs without an account.',
    ].join('\n'),
    tools: createTools(manifest),
    resources: [
      { uri: 'pillow://guide', name: 'guide', title: 'Pillow UI guide', description: 'What the library is, with a list of every page.', mimeType: 'text/markdown', read: () => llmsTxt(manifest) },
      { uri: 'pillow://everything', name: 'everything', title: 'All documentation', description: 'Every component, prop and example in one document. Long.', mimeType: 'text/markdown', read: () => llmsFull(manifest) },
      { uri: 'pillow://migration', name: 'migration', title: 'Migration', description: 'From version 1 to version 2.', mimeType: 'text/markdown', read: () => migrationMarkdown() },
      { uri: VIEW_URI, name: 'preview', title: 'Preview', description: 'Shows a theme or a contour beside the answer.', mimeType: 'text/html;profile=mcp-app', meta: { ui: { prefersBorder: false } }, read: () => previewHtml(manifest.version) },
    ],
    templates: [
      {
        uriTemplate: 'pillow://components/{slug}',
        name: 'component',
        title: 'A component',
        description: 'Props, examples and notes for one component.',
        mimeType: 'text/markdown',
        values: manifest.components.map((c) => c.slug),
        read: (slug) => {
          const found = manifest.components.find((c) => c.slug === slug);
          return found && componentMarkdown(found, manifest);
        },
      },
    ],
    prompts: [
      {
        name: 'build_screen',
        title: 'Build a screen',
        description: 'Builds a screen with Pillow UI from a description.',
        arguments: [{ name: 'what', description: 'What the screen is for and what should be on it.', required: true }],
        get: ({ what }) => `Build this screen with Pillow UI:\n\n${what}\n\nCall get_started first. Choose components with list_components and read each one with get_component before using it. Use one solid button, one level of raised surfaces and no color props. When you have written the code, run check_usage on it and fix what it finds.`,
      },
      {
        name: 'migrate_from_v1',
        title: 'Migrate from version 1',
        description: 'Moves code from version 1 to version 2.',
        arguments: [{ name: 'code', description: 'The code to migrate.', required: true }],
        get: ({ code }) => `Move this code from Pillow UI 1 to 2. Call get_migration for the table of changes, make them, and run check_usage on the result until it finds nothing. Say what you could not carry over.\n\n\`\`\`tsx\n${code}\n\`\`\``,
      },
    ],
  });
}
