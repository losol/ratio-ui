---
'@eventuras/ratio-ui': patch
'@eventuras/ratio-ui-core': minor
---

`Text color="secondary"` and `color="accent"` are readable now. They used the `--secondary` and `--accent` fills, and `--secondary` is a surface tint in every theme, so secondary text all but disappeared, and a bright accent such as Bureau's light ochre (`#f0b429`, 1.4:1 on its paper) failed in light themes.

- **New theme tokens `--secondary-text` and `--accent-text`**: the secondary and accent colours as text, in the same hue with the lightness adjusted to reach WCAG AA (4.5:1) on `--surface` and `--card`. The standard, Bureau, Tabula and Ink themes set them in light and dark. Where an accent already reads (the standard ochre, Ink's, every dark arm), `--accent-text` is the accent itself.
- **`Text`** reads `--secondary-text` and `--accent-text`, falling back to `--text-muted` when neither the theme nor the standard tokens define them. The props are unchanged.
- **Custom themes**: if your theme changes `--secondary` or `--accent`, set the matching text token in each mode, or the standard theme's values apply:

  ```css
  :root[data-theme="acme"] {
    --secondary-text: #4b5563;
    --accent-text: #b45309;
  }
  :root[data-theme="acme"][data-color-scheme="dark"] {
    --secondary-text: #9ca3af;
    --accent-text: #fbbf24;
  }
  ```

  The token contract in `docs/authoring-themes.md` and `tokens/theme-template.css` list them.
- **`@eventuras/ratio-ui-core`**: `ThemeMode` has two new optional keys, `secondaryText` and `accentText` (minor: new API). The Bureau and Tabula theme objects set them to the CSS values. A theme from `defineTheme` that leaves them out still type-checks, and `resolveTheme` fills them with `textMuted`, so `ResolvedMode` (the `colors` of `@eventuras/ratio-ui-native`'s `useTheme()`) always has both.
