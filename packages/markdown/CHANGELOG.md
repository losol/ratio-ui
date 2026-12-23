# @eventuras/markdown

## 0.18.0

### Minor Changes

- a51ac2e: New `MarkdownField` (beta): write markdown in a labelled textarea and preview it with `MarkdownContent`, in two tabs. Translate the tabs with `labels` (`write`, `preview`, `emptyPreview`), pass `MarkdownContent` options through `previewProps`, and use `required`, `minLength`, `errorMessage` and `isInvalid` as on other fields. The text submits under `name` from either tab.

## 0.17.0

### Minor Changes

- ba8ef93: GitHub alerts (`> [!NOTE]` and the other four) are now drawn by ratio-ui's `Callout`. They look the same, and `MarkdownContent`, `createCalloutComponents` and `CalloutLabels` work as before. The package now needs `@eventuras/ratio-ui` 2.44.0 or later.

## 0.16.3

### Patch Changes

- 6cf3857: GitHub alerts keep their type when you render with `rehype-raw`. `rehype-raw` re-parses the tree, and the alert type comes back as the hast property `dataCalloutType`, which `calloutSanitizeSchema` did not allow, so sanitization dropped it and every alert rendered as NOTE. This also affected callouts written as raw HTML (`<callout data-callout-type="WARNING">`). The schema now allows the type under both names. If you merge your own schema instead of using `calloutSanitizeSchema`, allow `dataCalloutType` on `callout` as well.
- f4988d4: `MarkdownContent` and `MarkdownEngine` now work from a React Server Component.
  
  Importing either from a server component failed with `createContext is not a function`: the engine passed its settings to the rendered elements through React context, and so did `MarkdownContent` for the GitHub alert titles, and React's server build has no context. Neither uses context any more, so a server page can render markdown without a `'use client'` wrapper. Nothing changes in how they render. Passing the same props again, even as new objects, still re-renders the content instead of remounting it, as in 0.16.2. Two changes remount part of it: switching `allowExternalLinks` remounts the links and images, and new `labels.callouts` (a language switch, say) remount the alerts, because each label set has its own callout component.
  
  `createCalloutComponents(labels)` now returns the same `callout` component for equal labels, even from a new object, so calling it during render no longer remounts the callouts.
- Updated dependencies [6cf3857]
- Updated dependencies [f4988d4]
  - @eventuras/markdown-react@0.2.3

## 0.16.2

### Patch Changes

- 3aca8a8: Fix: rendered markdown no longer remounts every time its parent renders again.
  
  `MarkdownEngine` declared its element overrides (paragraphs, links, headings, code blocks and the rest) inside render, so each render handed React new component types. React then unmounted and remounted the whole document, throwing away state held below it: a highlighted code block highlighted again, a `codeBlock` that draws a diagram drew it again, and a widget in a fence restarted. The overrides are now defined once and read the renderer set, `allowExternalLinks` and `codeBlock` from context, so new props re-render the elements instead of remounting them.
  
  `MarkdownContent` did the same with its GitHub alert panels, making a callout component per render. It now uses one, taking `labels.callouts` from context. `createCalloutComponents` is unchanged, but call it once, outside render.
  
  `customComponents` follow the same rule: define them outside render, or memoize them.
- Updated dependencies [3aca8a8]
  - @eventuras/markdown-react@0.2.2

## 0.16.1

### Patch Changes

- f2e40a8: Relax the Node engine requirement to >=22 (drop the <25 upper bound).
- Updated dependencies [f2e40a8]
  - @eventuras/markdown-react@0.2.1

## 0.16.0

### Minor Changes

- eaa4249: GitHub alerts work out of the box. `MarkdownContent` now renders `> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]` and `> [!CAUTION]` as a `Panel` with the type's icon and title, in the GitHub style: a coloured stripe on the left and a coloured title. Before this they needed three props (`remarkPlugins`, `sanitizeSchemaExtension`, `customComponents`) and otherwise showed as a quote starting with a literal `[!NOTE]`.
  
  - New `callouts` prop (default `true`). `callouts={false}` keeps alerts as plain blockquotes.
  - New `labels.callouts` translates the five titles, which fall back to English.
  - Lucide icons (Info, Lightbulb, MessageSquareWarning, AlertTriangle, OctagonAlert) replace the emoji. `IMPORTANT` takes the primary colour, so it no longer looks like `NOTE`.
  - The panels are no longer live regions. A `CAUTION` in static content used to be announced as `role="alert"`.
  - `createCalloutComponents(labels)` is exported for custom setups. `calloutComponents` still works, and passing the three props yourself is harmless.
  - `@eventuras/ratio-ui` exports the `Lightbulb`, `MessageSquareWarning` and `OctagonAlert` icons. The `@eventuras/markdown` peer range moves to `^2.28.0` for them.
- 0b7b1d7: GFM tables get renderer slots. `MarkdownRenderers` gains optional `table`, `tableHead`, `tableBody`, `tableRow`, `tableHeadCell` and `tableCell` slots. Each falls back to the plain element, so existing renderer sets keep working. Column alignment (`:--`, `:-:`, `--:`) reaches the cells as `style.textAlign`.
  
  `ratioRenderers` maps them to the ratio-ui `Table`, `Table.Header`, `Table.Body`, `Table.Row`, `Table.HeadCell` and `Table.Cell`, so markdown tables in `MarkdownContent` are styled, scroll horizontally when wide, and keep their alignment. Before this they fell through as unstyled `<table>` elements.

### Patch Changes

- Updated dependencies [0b7b1d7]
  - @eventuras/markdown-react@0.2.0

## 0.15.1

### Patch Changes

- a875a24: Internal engine/renderer split — no API change. `MarkdownContent` is now a
  thin binding of a design-system-agnostic engine (`src/core/`) to a Ratio UI
  renderer set (`src/ratio/`), along the semantic `MarkdownRenderers` contract
  described in `docs/adr/0001-engine-renderer-split.md`. Parsing, sanitization,
  URL policy, and fence extraction live in the engine; renderer sets are plain
  prop-to-component mappings. A build guard (`check-core-imports`) keeps
  `src/core/` free of design-system imports so it stays extractable to a
  standalone package.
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

- Updated dependencies [e6adb33]
  - @eventuras/markdown-react@0.1.0

## 0.15.0

### Minor Changes

- 50b0909: **Breaking:** replace `enableRawHtml` with a general `rehypePlugins` prop, and drop `rehype-raw` as a dependency.

  `rehype-raw` was imported unconditionally but only used when `enableRawHtml` was true, so every consumer shipped ~50 kB gzipped — more than half the package's total dependency weight — for a feature most never turned on. It is now supplied by the consumer, the same way `remarkPlugins` already works:

  ```tsx
  // before
  <MarkdownContent markdown={md} enableRawHtml />;

  // after — pnpm add rehype-raw
  import rehypeRaw from "rehype-raw";
  <MarkdownContent markdown={md} rehypePlugins={[rehypeRaw]} />;
  ```

  Sanitization is unchanged and unchanged*able*: `rehype-sanitize` always runs last, after any consumer plugins, so markup a plugin introduces is still filtered by the schema.

  Consumers that never set `enableRawHtml` need no change and get the smaller bundle for free.

## 0.14.0

### Minor Changes

- ce9a5a7: Add a `codeBlock` component slot to `MarkdownContent` — the opt-in seam for
  syntax highlighting. Pass `@eventuras/ratio-ui-shiki`'s CodeBlock and fenced
  code blocks highlight (theme-aware, client-side); by default nothing changes
  and no highlighter code is bundled. The slot receives the exact props the
  built-in CodeBlock rendering uses (`MarkdownCodeBlockProps`, exported), so
  CodeBlock-compatible components are drop-ins that match the default
  appearance. Inline code and unknown-language fallback are unaffected.

## 0.13.0

### Minor Changes

- 71c0a89: Fix dark mode. Code blocks, inline code, blockquotes and rules were rendered
  with hardcoded light Tailwind greys and turned near-invisible under
  `data-theme="dark"`. Rendering now delegates to ratio-ui's theme-aware
  components, so no hardcoded colours remain in the component map:

  - fenced code blocks → `CodeBlock`
  - inline code → `InlineCode`
  - blockquotes → `Blockquote`
  - thematic breaks → `Divider`

  Requires `@eventuras/ratio-ui` `^2.15.0` (peer range raised from `^2.13.0`) for
  the new `InlineCode` and `Divider` primitives.

- 80cbd81: Add `extractHeadings(markdown)`, which pulls the h2/h3 headings out of raw
  markdown as a `TocHeading[]` for an "on this page" table of contents. Ids are
  produced with ratio-ui's `slugify`, so they match the anchors a heading
  renderer puts on the page; fenced code blocks are skipped and link/emphasis
  syntax is stripped from the visible text. Pairs with
  `@eventuras/ratio-ui/core/TableOfContents`.
- f8207a1: Move the markdown engine into runtime dependencies, and name its component type.

  - `react-markdown`, `rehype-raw`, `rehype-sanitize` and `remark-gfm` move from
    peer to regular dependencies. They are internal implementation — the component
    builds its own render pipeline and shares no instance across the package
    boundary — so consumers no longer have to install them by hand. Only `react`,
    `react-dom` and `@eventuras/ratio-ui`, which genuinely need one shared copy,
    remain peers.
  - New exported type `MarkdownComponents` for `customComponents`. It is
    react-markdown's `Components` (plus custom element names from remark plugins),
    aliased so consumers import it from this package instead of reaching into
    react-markdown, and so the name survives a future change of renderer.

## 0.12.0

### Minor Changes

- 2f52323: **Moved into `losol/ratio-ui`.** The package now lives beside the design system
  it renders with, and is released from this repository.

  - **Relicensed from MIT to MPL-2.0**, matching the rest of the Ratio UI family.
  - **Renumbered onto a `0.x` line.** The package was never published to npm — its
    old version tracked the `eventuras` monorepo rather than this package's own
    API — so `9.0.6` became `0.11.6`, each former major bump becoming a minor one.
  - The `@eventuras/ratio-ui` peer range tightens from `>=1` to `^2.13.0`. The old
    range accepted a v1 design system against components written for v2.
  - Shared config now comes from this repository's `@ratio-ui/*` packages
    (typescript, vite and eslint config) instead of the `@eventuras/*` ones.
  - `test` runs `vitest run` rather than watch mode, and the package is registered
    as a vitest project at the repo root so its jsdom environment and setup files
    apply — without that, its tests would silently skip locally and fail in CI.
  - **Fixed: extending the sanitize schema dropped the default attributes** for
    any tag the extension also named. Both `mergeSanitizeSchemas` and
    `MarkdownContent`'s own merge used a shallow spread, so extending `a` with a
    single attribute discarded the rest of GitHub's allowlist for `a` — including
    `href`, silently breaking every link. Attribute lists are now concatenated
    per tag and de-duplicated.
  - Documentation fix: the README claimed `data:` URLs were blocked outright. They
    are blocked in links but allowed for images, per GitHub's default schema.

> **Versions before the move were renumbered.** This package was developed in
> the `eventuras` monorepo and never published to npm, so its version tracked
> that repository rather than this package's own API. On moving here it was
> renumbered onto a `0.x` line: each former major bump became a minor bump
> (the breaking slot in `0.x`), so `9.0.6` became `0.11.6`. The entries below
> keep their original text — only the version headings changed.

## 0.11.6

### Patch Changes

- 5519c0b: Consume `@eventuras/ratio-ui` (`^2.7.0`) and `@eventuras/ratio-ui-next` (`^0.2.0`) from npm instead of the workspace; both libraries now live in `losol/ratio-ui`.

## 0.11.5

### Patch Changes

- a29b507: Stop bundling runtime dependencies into published library output, and stop minifying.

  The vanilla/react/next library presets used to inline every transitive dep (e.g. `oauth4webapi` was bundled into `@eventuras/fides-auth`) and minify class/function names. Two consequences:
  - **`instanceof` failed across module boundaries.** A consumer importing `ResponseBodyError` from `openid-client` got a different class than the one a library threw, because the library carried its own bundled+renamed copy.
  - **Stack traces were unreadable** — minified names like `j` instead of `ResponseBodyError`.

  The presets now:
  - Auto-externalize every entry in the consumer's `dependencies`, `peerDependencies`, and `optionalDependencies` (plus `node:*` built-ins).
  - Set `build.minify: false` (libraries should not minify — consumers minify their own bundle).
  - Emit sourcemaps so consumer stack traces map back to original sources.

  No API changes — all affected packages are bumped `patch`. The only observable effect is leaner, more debuggable output: deps are required at install time (already the case via each lib's `dependencies`) instead of duplicated inside the bundle.

## 0.11.4

### Patch Changes

- Updated dependencies [3543c98]
  - @eventuras/ratio-ui@1.0.4

## 0.11.3

### Patch Changes

- 7c9fe79: chore: update dependencies
- Updated dependencies [7c9fe79]
  - @eventuras/ratio-ui@1.0.3

## 0.11.2

### Patch Changes

- Updated dependencies [e0b00a9]
  - @eventuras/ratio-ui@1.0.2

## 0.11.1

### Patch Changes

- Updated dependencies [e073558]
  - @eventuras/ratio-ui@1.0.1

## 0.11.0

### Patch Changes

- Updated dependencies [abaa171]
- Updated dependencies [202f819]
- Updated dependencies [7b0c54c]
  - @eventuras/ratio-ui@1.0.0

## 0.10.1

### Patch Changes

- Updated dependencies [d5634da]
  - @eventuras/ratio-ui@0.14.1

## 0.10.0

### Minor Changes

- ed973fc: ### Callout rendering
  - Add `remarkCallout` remark plugin — detects `> [!TYPE]` in blockquotes
  - Add `calloutComponents` using ratio-ui `Panel` component
  - Add `calloutSanitizeSchema` — sanitization whitelist for callout elements

## 0.9.0

### Patch Changes

- Updated dependencies [bbb9111]
- Updated dependencies [0e1796e]
  - @eventuras/ratio-ui@0.14.0

## 0.8.0

### Patch Changes

- Updated dependencies [0b4b869]
  - @eventuras/ratio-ui@0.13.0

## 0.7.0

### Minor Changes

- cc205db: ### 🧱 Features
  - feat(markdown): add schedule components (b0bb89a) [@eventuras/markdown]

### Patch Changes

- Updated dependencies [fce9a48]
- Updated dependencies [cc205db]
- Updated dependencies [21d0d6f]
  - @eventuras/ratio-ui@0.12.0

## 0.6.0

### Patch Changes

- Updated dependencies [c32e23c]
- Updated dependencies [39bd56b]
- Updated dependencies [c32e23c]
  - @eventuras/ratio-ui@0.11.0

## 0.5.1

### Patch Changes

- Updated dependencies [4a6097f]
  - @eventuras/ratio-ui@0.10.1

## 0.5.0

### Patch Changes

- Updated dependencies
  - @eventuras/ratio-ui@0.10.0

## 0.4.0

### Patch Changes

- Updated dependencies
- Updated dependencies
  - @eventuras/ratio-ui@0.9.0

## 0.3.2

### Patch Changes

- chore: update deps
- Updated dependencies
  - @eventuras/ratio-ui@0.8.2

## 0.3.1

### Patch Changes

- chore: update dependencies across frontend packages
- Updated dependencies
  - @eventuras/ratio-ui@0.8.1

## 0.3.0

### Patch Changes

- Updated dependencies
  - @eventuras/ratio-ui@0.8.0

## 0.2.0

### Patch Changes

### 🐞 Bug Fixes

- fix(markdown): update build and exports (21a1879) [@eventuras/markdown]
- fix(markdown): remove unused turbo definition (ac4348e) [@eventuras/markdown]

### 🧹 Maintenance

- chore(convertoapi,docsite,web,markdown,scribo,sdk): upgrade deps (b2de638) [@eventuras/markdown]

- Updated dependencies
  - @eventuras/ratio-ui@0.7.0

## 0.1.1

### Patch Changes

- - chore(convertoapi,docsite,web,markdown,scribo,sdk): upgrade deps (51e931b) [@eventuras/markdown]

## 0.1.0

### Minor Changes

- ## Initial history (pre-Changesets)
  - chore(markdown): prepare package (5ef73b0)
  - test(markdown): add tests to markdown component (82f3b9a)
  - feat(markdown): sanitizeMarkdown and strip invisible spaces (37903a6)
