---
'@eventuras/ratio-ui': patch
---

Move ratio-ui off its own deprecated APIs ahead of 3.0, and add a migration guide.

- Internal buttons (`AlertDialog`, `FileDrawer`, `Pagination`, `ProductCard`, `SessionWarning`, `ThemeToggle`) use `onPress` and `isDisabled` instead of the deprecated `onClick` and `disabled`.
- `Switch` is built on React Aria's `SwitchField` and `SwitchButton`, which replace the deprecated `Switch`. Its props, DOM and class hooks are unchanged.
- `Form`'s `onSubmit` is typed from the `<form>` element instead of React's deprecated `FormEventHandler`. The accepted handlers are the same.
- New guide, `docs/upgrading-to-3.md`: every deprecated prop and component with its replacement, and the move of dark mode to `data-color-scheme`.
