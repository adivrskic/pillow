# Changelog

## 2.0.0

A rewrite. [The migration guide](https://pillow-ui.netlify.app/docs/migration) lists every renamed prop, and `npx @adivrskic/pillow check <files>` finds them in your code.

### Added

- 26 components: Accordion, Avatar, Breadcrumbs, Checkbox, ColorField, CommandMenu, Contour, Dial, Dialog, Dock, Kbd, Menu, Meter, NumberField, Pagination, Popover, Progress, RadioGroup, Ring, SegmentedControl, Select, Skeleton, Slider, Tabs, Theme and Tooltip.
- A contour engine that works without React or a DOM, at `@adivrskic/pillow/contour`.
- Theme functions with contrast checks, at `@adivrskic/pillow/theme`.
- An MCP server over stdio and HTTP, at `@adivrskic/pillow/mcp`, and a command line.
- An agent skill, and the documentation as Markdown and JSON.
- `layers.css`, for apps whose own CSS is in cascade layers.

### Changed

- Every shadow comes from `--pw-base` and `--pw-light`. Components take no color props.
- Styles are imported once, from `@adivrskic/pillow/styles.css`.
- ES modules only. React 18.2 or later.
- Container is now Surface.

### Fixed

- React was bundled into the package, so every app carried a second copy.
- Importing the package hid every checkbox on the page and restyled all headings, paragraphs, links and buttons.
- Switch never called `onChange`, and TextField never called `onTextChange`.
- Toast never went away after its duration, and set a new timer on every render.
- Button crashed when pressed without `onClick`. With `href` it had no background or shadow, and stayed usable when disabled.
- IconButton, and the close icons of Alert and Toast, were not buttons and could not be reached from the keyboard.
- A missing color was read as hex digits, which drew shadows in a color nobody chose.
- Class names contained "false", "null" and "undefined".
- The package asked for webpack as a peer, and for postcss and react-icons at run time.
