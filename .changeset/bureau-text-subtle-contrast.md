---
'@eventuras/ratio-ui-core': patch
'@eventuras/ratio-ui': patch
---

Bureau light: `--text-subtle` (`textSubtle` in the theme data) is one step darker, `#6a634f` instead of `#6b6450`. Small subtle text on Bureau's paper background now meets WCAG AA (4.54:1, was 4.47:1). The hue is unchanged and the difference is not visible; on cards the contrast rises from 5.79:1 to 5.88:1. React Native apps using `@eventuras/ratio-ui-native` with the default Bureau theme pick it up through `@eventuras/ratio-ui-core`.
