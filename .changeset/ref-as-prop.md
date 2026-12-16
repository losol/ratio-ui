---
'@eventuras/ratio-ui': patch
'@eventuras/ratio-ui-next': patch
'@eventuras/ratio-ui-native': patch
---

`Button`, `ActionButton`, `Link`, `SkipLink`, `SearchField`, `Checkbox`, `Chat.Log` and `Console.Body` take `ref` as a regular prop instead of through `forwardRef`, as React 19 allows; so do `Link` in `ratio-ui-next` and `ChatLog` in `ratio-ui-native`. Nothing changes for callers: the ref still reaches the same element, and `ComponentRef` and `ComponentProps<…>['ref']` give the same types.
