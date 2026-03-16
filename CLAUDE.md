# @wwwide/glyph

Node.js library for building TUI (terminal UI) applications. Component-based, no JSX.

## Commands

```bash
npm run dev       # Run Stash file manager (tsx stash/index.ts)
npm run build     # Bundle with esbuild + emit declarations with tsc
npm run lint      # ESLint
npm run format    # Prettier
npm run test      # Vitest
```

## Architecture

### Component tree

All UI elements extend the abstract `Component` class. A tree of components is rendered by `Renderer` into terminal output. `Application` owns the process lifecycle (raw mode, alternate screen buffer, keyboard input).

```
Application
  └── Renderer
        └── Box (root, fill: true)
              └── Box / Select / Text / ...
```

### Rendering

`render(ctx: RenderContext): RenderResult` — every component receives available `{ width, height }` from its parent and returns strings or child components. `Renderer` traverses the tree top-down, collecting strings for terminal output.

`RenderResult = Component | string | (Component | string)[]`

Container components (e.g. `Box`) call `collectLines(children, ctx)` — a protected method on `Component` that recursively collects string output from child components.

### Invalidation

When a component's state changes it calls `this.invalidate()`, which propagates up through `onUpdated` callbacks registered by parent containers. The root handler registered by `Renderer` triggers a full re-render.

Each container must register callbacks on its children in the constructor:

```ts
this.children.forEach((child) => child.onUpdated(() => this.invalidate()))
```

### Focus

`FocusManager` receives a flat list of focusable components via `root.getFocusable()`, which recursively walks `children` collecting those with `focusable === true`. Tab / Shift+Tab cycle focus; the focused component receives `onKey()` calls.

Interactive components set `readonly focusable = true`.

## File structure

```
src/
  ui/                 # UI kit
    Application/      # Process lifecycle, keyboard, alt screen buffer
    components/
      Component/      # Abstract base class + RenderResult/RenderContext types
      Box/            # Container: fill, border, padding, backgroundColor
      Stack/          # Flex-like container, direction: row | column
      Select/         # Navigable list, focusable
      Text/           # Leaf text node with optional color/backgroundColor
    FocusManager.ts
    Renderer.ts
    index.ts          # Public API
  app/                # Stash file manager
    components/       # App-specific components (FilePanel, StatusBar, …)
    index.ts          # Entry point
```

Each component lives in its own folder: `ComponentName.ts`, `ComponentName.types.ts`, `index.ts`.

## Conventions

- Files containing classes are named with PascalCase (`Box.ts`, not `box.ts`)
- Use `type`, not `interface`
- Always use curly braces for `if` statements
- Periods at the end of sentences in code comments
- No semicolons (Prettier)
- `tsx` runs the playground directly — no build step needed for development
