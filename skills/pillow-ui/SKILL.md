---
name: pillow-ui
description: Build neumorphic (soft UI) interfaces in React with @adivrskic/pillow - components, themes and generated topographic contours. Use when a project depends on @adivrskic/pillow, or when someone asks for a neumorphic, soft, embossed, tactile or clay-like interface, or for contour or relief backgrounds.
---

# Pillow UI

Its props differ from other libraries, so look components up instead of guessing.

## Look things up

With the `pillow-ui` MCP server connected, call `get_started`, then `list_components`, then `get_component` for each one you use. Without it, the same information is in:

- `npx @adivrskic/pillow docs` (all components) and `npx @adivrskic/pillow docs <name>` (one)
- `node_modules/@adivrskic/pillow/dist/llms-full.txt`
- `https://pillow-ui.netlify.app/components/<name>.md`

## Set it up

1. `npm install @adivrskic/pillow`
2. Import the stylesheet once, in the entry file: `import '@adivrskic/pillow/styles.css'`. Use `layers.css` in its place when the app's own CSS is in cascade layers, as with Tailwind 4.
3. Put `className="pw-page"` on the body, or wrap the app in `<Theme>`.

## Rules that keep it looking right

- The page and the surfaces on it are one color. A raised component on another background looks broken, so wrap that area in `<Theme base="#…">`.
- Components take no color props. Use `<Theme base accent>` or the `--pw-*` properties. `tone` is for meaning (danger, success), not for decoration.
- One light for the whole page, set at the root.
- One level of raised surfaces. Inside a raised surface, use pressed ones.
- One `variant="solid"` button per view. The rest are raised or quiet.
- 24 to 40 pixels between raised things, so their shadows have room.
- Pale or dark bases. A mid-tone leaves no room for light or shade, and text on it fails contrast.
- Every field has a `label`, and every IconButton has a `label`.
- Router links go in `render`: `<Button render={<Link to="/x" />}>Open</Button>`.
- State: `onValueChange` (text, numbers, choices), `onCheckedChange` (Switch, Checkbox), `onClose` (Dialog), `onOpenChange` (CommandMenu).

## Choosing colors

Use `create_theme`, or `npx @adivrskic/pillow theme --base "#efe4f6" --accent "#8a3bb8"`. Both of them check the theme against WCAG AA. If a check fails, tell the person which one and use the accent it suggests.

## Contours

`<Contour seed="any text" pattern="islands" levels={6}>` draws relief, and children go on top. The same seed always draws the same thing, so keep it in the code. Put text where the relief is calm, or fade one side with a mask. For a file, use `npx @adivrskic/pillow contour --seed "…" -o hero.svg`.

## Check your work

Run `check_usage` on each file you wrote, or `npx @adivrskic/pillow check <files>`, and fix what it finds. Then look at the result in light and dark.
