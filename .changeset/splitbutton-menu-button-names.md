---
'@eventuras/ratio-ui': minor
---

`SplitButton` takes `onPress` and `isDisabled`, as `Button` does, and its actions take `onAction`. `Menu.Button` takes `onAction`, the name React Aria gives a menu item's handler. The old `onClick` and `disabled` still work and are deprecated until 3.0; when both are given, the new name wins (on `SplitButton`'s primary half both handlers run). `SplitButton`'s primary half is now a React Aria button, so `onPress` fires once for mouse, touch, keyboard and screen readers.
