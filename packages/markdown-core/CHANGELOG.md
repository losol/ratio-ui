# @eventuras/markdown-core

## 0.1.2

### Patch Changes

- 6cf3857: GitHub alerts keep their type when you render with `rehype-raw`. `rehype-raw` re-parses the tree, and the alert type comes back as the hast property `dataCalloutType`, which `calloutSanitizeSchema` did not allow, so sanitization dropped it and every alert rendered as NOTE. This also affected callouts written as raw HTML (`<callout data-callout-type="WARNING">`). The schema now allows the type under both names. If you merge your own schema instead of using `calloutSanitizeSchema`, allow `dataCalloutType` on `callout` as well.

## 0.1.1

### Patch Changes

- f2e40a8: Relax the Node engine requirement to >=22 (drop the <25 upper bound).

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
