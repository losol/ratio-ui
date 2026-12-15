---
'@eventuras/ratio-ui': patch
---

`Button`, `ActionButton`, `Link`, `SkipLink`, `SearchField`, `Checkbox`, `Chat.Log` and `Console.Body` take `ref` as a regular prop instead of through `forwardRef`, as React 19 allows. Nothing changes for callers: the ref still reaches the same element, and `ComponentRef` and `ComponentProps<…>['ref']` give the same types.
