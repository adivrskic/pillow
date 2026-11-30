# Pillow UI

Neumorphic React components lit by one light. One base color and one light angle draw every shadow, so two values restyle all of it.

- 39 components, accessible from the keyboard, in light and dark
- A contour engine that draws topographic relief from a seed, an outline, a function or a preset
- No runtime dependencies. A Button is under 1 KB, and all of it is 19 KB of JavaScript and 9 KB of CSS, compressed
- An MCP server, a command line, an agent skill and machine-readable docs

[Documentation and playgrounds](https://pillow-ui.netlify.app)

## Install

```sh
npm install @adivrskic/pillow
```

```tsx
import '@adivrskic/pillow/styles.css';
import { Button, Contour, Surface } from '@adivrskic/pillow';

export function Hero() {
  return (
    <Contour seed="pale-reef-418" levels={6}>
      <Surface padding="lg">
        <Button variant="solid">Open the map</Button>
      </Surface>
    </Contour>
  );
}
```

Put `class="pw-page"` on the body, so the page has the same color as the components.

If your own CSS is in cascade layers (Tailwind 4, for one), import `@adivrskic/pillow/layers.css` in place of `styles.css`, and your rules win over the library's.

## Theme

```css
:root {
  --pw-base: #efe4f6;
  --pw-accent: #8a3bb8;
  --pw-light: -45deg;
}
```

Or wrap a part of the page in `<Theme base="#28233f">`. The [studio](https://pillow-ui.netlify.app/studio) makes themes and checks their contrast.

## For AI assistants

```sh
claude mcp add pillow-ui -- npx -y @adivrskic/pillow mcp
```

Or run `npx @adivrskic/pillow init` in a project to add the server to `.mcp.json` and the skill to `.claude/skills`. The server is read-only, needs no account and speaks the current protocol (2026-07-28) and the older ones. See [AI tools](https://pillow-ui.netlify.app/docs/ai).

## Command line

```sh
npx @adivrskic/pillow docs dial
npx @adivrskic/pillow check src/App.tsx
npx @adivrskic/pillow theme --base "#efe4f6"
npx @adivrskic/pillow contour --seed "pale-reef-418" -o hero.svg
```

## Moving from version 1

`npx @adivrskic/pillow check <files>` lists every line that has to change. [The migration guide](https://pillow-ui.netlify.app/docs/migration) has the whole table.

## Develop

```sh
npm install
npm run check   # types, build and tests
```

`AGENTS.md` describes how the code is laid out. The documentation site is in [pillow-ui-app](https://github.com/adivrskic/pillow-ui-app).

## License

ISC
