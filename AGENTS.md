# Working on Pillow UI

A React component library. Types and JavaScript come from `tsc`, CSS is joined by `scripts/build.mjs`, and everything that describes the library is generated from its source by `scripts/manifest.mjs`.

## Layout

- `src/components/<slug>/` has `<Name>.tsx`, `<slug>.css` and `<slug>.examples.tsx`.
- `src/styles/tokens.css` derives every color and shadow from seven inputs. `src/theme/index.ts` is the same math in JavaScript, and the two have to agree.
- `src/contour/index.ts` is the contour engine. No DOM, no dependencies, no `Math.random`.
- `src/docs/notes.ts` has what a person writes about each component. Props, types and defaults are read from the interface in the component's file.
- `src/ai/` has the Markdown, the search, the usage checker and the MCP server.
- `src/ai/manifest.data.ts`, `src/ai/engine.data.ts` and `src/examples.ts` are generated. Don't edit them.

## Rules

- No runtime dependencies. React is a peer.
- A component never takes a color. It uses `--pw-*` and, for meaning, `--tone`.
- Derive colors with `oklab(from … l a b)`. Newer browsers drop the hue of nearly gray colors, so `oklch(from … l c h)` turns pale bases pink.
- CSS goes inside `@layer pillow.components { … }` at the top level of the file. The build makes an unlayered copy from it. No bare element selectors.
- Use the native element where there is one. Everything works from the keyboard.
- Files with state or effects start with `'use client'`.
- Every prop has a JSDoc line. `@default`, `@min`, `@max`, `@step` and `@control` feed the playground. The build fails without them.
- Copy is plain, whole sentences. Buttons are verbs.

## Adding a component

1. Create its folder with the three files. The examples file exports `Playground(props)`, which spreads `{...props}`, and at least one example with a JSDoc line.
2. Export it from `src/index.ts`.
3. Add its notes to `src/docs/notes.ts`.
4. `npm run check`. The tests render, hydrate and check the accessibility of every example by themselves.

## Before you finish

`npm run check` passes. If you changed `tokens.css`, change `src/theme/index.ts` too, and run the browser checks in pillow-ui-app, which compare the two.
