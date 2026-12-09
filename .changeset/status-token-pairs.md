---
'@eventuras/ratio-ui': patch
---

`ToastRenderer`, `Menu` and `Stepper` now draw status colours from the theme's status token pairs, so their text stays readable in every theme.

- **`ToastRenderer`:** info, success, warning and error toasts were white text on the status fill. On the warning fill that was unreadable. They now use each status's `*-on-solid` ink, and the close button follows that ink.
- **`Menu`:** danger items (`variant="danger"`) used the error fill colour as text. They now use `--error-text`.
- **`Stepper`:** the complete and error markers used the fixed `success-500` and `error-500` steps with white text. They now use the theme's `success` and `error` fills with their on-solid ink.
