---
'@eventuras/ratio-ui': minor
---

`Panel` and `Callout` pass other HTML attributes to their root element, so `id`, `data-*`, `aria-*` and event handlers reach the DOM, and both take a `ref`. For `Panel` the root is the `<section>` (or `as`), the `<a>` with `href`, or the `<details>` when `collapsible`.

`Panel`'s `testId` is deprecated: pass `data-testid`. It still works until the next major.
