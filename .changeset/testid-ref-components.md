---
'@eventuras/ratio-ui': minor
---

`Link`, `ChatLog` and `Console.Entry` now pass HTML attributes (`id`, `data-*`, `aria-*`, event handlers) through to their root element. `Button`, `ActionButton`, `SkipLink`, `Console`, `Checkbox` and `TextField` already did, and `SearchField` passes `data-*` on to its root. Pass `data-testid` instead of `testId`: `testId` is deprecated on all of them, still works, and goes in 3.0. It lands on the same element as before.
