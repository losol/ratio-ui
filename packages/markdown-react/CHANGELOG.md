# @eventuras/markdown-react

## 0.2.3

### Patch Changes

- 6cf3857: GitHub alerts keep their type when you render with `rehype-raw`. `rehype-raw` re-parses the tree, and the alert type comes back as the hast property `dataCalloutType`, which `calloutSanitizeSchema` did not allow, so sanitization dropped it and every alert rendered as NOTE. This also affected callouts written as raw HTML (`<callout data-callout-type="WARNING">`). The schema now allows the type under both names. If you merge your own schema instead of using `calloutSanitizeSchema`, allow `dataCalloutType` on `callout` as well.
- f4988d4: `MarkdownContent` and `MarkdownEngine` now work from a React Server Component.
  
  Importing either from a server component failed with `createContext is not a function`: the engine passed its settings to the rendered elements through React context, and so did `MarkdownContent` for the GitHub alert titles, and React's server build has no context. Neither uses context any more, so a server page can render markdown without a `'use client'` wrapper. Nothing changes in how they render. Passing the same props again, even as new objects, still re-renders the content instead of remounting it, as in 0.16.2. Two changes remount part of it: switching `allowExternalLinks` remounts the links and images, and new `labels.callouts` (a language switch, say) remount the alerts, because each label set has its own callout component.
  
  `createCalloutComponents(labels)` now returns the same `callout` component for equal labels, even from a new object, so calling it during render no longer remounts the callouts.
- Updated dependencies [6cf3857]
  - @eventuras/markdown-core@0.1.2

## 0.2.2

### Patch Changes

- 3aca8a8: Fix: rendered markdown no longer remounts every time its parent renders again.
  
  `MarkdownEngine` declared its element overrides (paragraphs, links, headings, code blocks and the rest) inside render, so each render handed React new component types. React then unmounted and remounted the whole document, throwing away state held below it: a highlighted code block highlighted again, a `codeBlock` that draws a diagram drew it again, and a widget in a fence restarted. The overrides are now defined once and read the renderer set, `allowExternalLinks` and `codeBlock` from context, so new props re-render the elements instead of remounting them.
  
  `MarkdownContent` did the same with its GitHub alert panels, making a callout component per render. It now uses one, taking `labels.callouts` from context. `createCalloutComponents` is unchanged, but call it once, outside render.
  
  `customComponents` follow the same rule: define them outside render, or memoize them.

## 0.2.1

### Patch Changes

- f2e40a8: Relax the Node engine requirement to >=22 (drop the <25 upper bound).
- Updated dependencies [f2e40a8]
  - @eventuras/markdown-core@0.1.1

## 0.2.0

### Minor Changes

- 0b7b1d7: GFM tables get renderer slots. `MarkdownRenderers` gains optional `table`, `tableHead`, `tableBody`, `tableRow`, `tableHeadCell` and `tableCell` slots. Each falls back to the plain element, so existing renderer sets keep working. Column alignment (`:--`, `:-:`, `--:`) reaches the cells as `style.textAlign`.
  
  `ratioRenderers` maps them to the ratio-ui `Table`, `Table.Header`, `Table.Body`, `Table.Row`, `Table.HeadCell` and `Table.Cell`, so markdown tables in `MarkdownContent` are styled, scroll horizontally when wide, and keep their alignment. Before this they fell through as unstyled `<table>` elements.

## 0.1.0

### Minor Changes

- e6adb33: The `@eventuras/markdown*` family splits into tiers (ADR-0001, PR 2 of the
  package split):

  - **`@eventuras/markdown-core`** (new) — framework-agnostic utilities and
    remark plugins: `normalizeMarkdown`, `mergeSanitizeSchemas`,
    `extractHeadings` (with injectable `slugify`), `remarkCallout` +
    `calloutSanitizeSchema`. No React; `unist-util-visit` is the only
    dependency.
  - **`@eventuras/markdown-react`** (new) — the React engine extracted from
    `@eventuras/markdown`: `MarkdownEngine` + the `MarkdownRenderers` slot
    contract are now public API, so a design-system binding is a plain
    prop-to-component mapping. Parsing, GFM, the sanitize-last pipeline, URL
    policy, and fence extraction are owned by the engine. Re-exports the core
    tier.
  - **`@eventuras/markdown`** — unchanged for consumers: same exports, same
    behavior. It now binds the engine to Ratio UI renderers and re-exports the
    shared helpers.

### Patch Changes

- Updated dependencies [e6adb33]
  - @eventuras/markdown-core@0.1.0
