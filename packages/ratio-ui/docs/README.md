# Ratio UI Documentation

This directory contains design and implementation notes for
`@eventuras/ratio-ui`. Component examples live in Storybook next to the source;
these docs cover package-level contracts and decisions.

## Guides

| Document | Purpose |
| --- | --- |
| [`upgrading-to-3.md`](upgrading-to-3.md) | Moving off the APIs 3.0 removes: every deprecated prop and component, its replacement, and the `data-color-scheme` switch. |
| [`css-exports.md`](css-exports.md) | Explains the CSS entry points and when to use each one. |
| [`authoring-themes.md`](authoring-themes.md) | Describes the custom theme contract and required tokens. |
| [`bureau-theme-spec.md`](bureau-theme-spec.md) | Captures the Bureau theme direction and token choices. |
| [`tabula-theme-spec.md`](tabula-theme-spec.md) | The Tabula theme: the printed sheet, its tokens and what Ratio learned for it. |
| [`autocomplete-api-design.md`](autocomplete-api-design.md) | Records the Autocomplete API design notes. |
| [`chat-prompt-api-design.md`](chat-prompt-api-design.md) | `Chat.Prompt`, small forms inside chat messages: what is built (confirm, choice) and what is proposed (fields, native). |
| [`achievement-badge.md`](achievement-badge.md) | Celebrating a newly earned badge with `AchievementBadge`'s `celebrate` prop. |
| [`fx.md`](fx.md) | Visual effects (beta): `play()`, `useFx()`, the weather and occasion presets, budgets and motion rules. |
| [`occasions.md`](occasions.md) | Marking a day with `data-occasion`: the openings ratio-ui gives the chrome, and what belongs to the app. |

## Architecture Decisions

| ADR | Purpose |
| --- | --- |
| [`adr/0001-spacing-borders-colors.md`](adr/0001-spacing-borders-colors.md) | Documents the spacing, border, and color token decision. |
| [`adr/0002-token-utility-syntax.md`](adr/0002-token-utility-syntax.md) | One spelling per token utility: canonical (`bg-card`) or arbitrary (`text-(--text-muted)`), enforced by `check-token-syntax`. |
| [`../../ratio-ui-core/docs/adr/0002-open-badges.md`](../../ratio-ui-core/docs/adr/0002-open-badges.md) | Open Badges 3.0 as the data behind `badges/`: the data in core, the drawing here, signing elsewhere. |

## Where To Document New Work

- Use Storybook stories for common examples, variants, and visual states.
- Add a component-level `README.md` beside the component when setup, API shape,
  or integration details need prose.
- Add a file here for package-level contracts such as CSS entry points, tokens,
  theming, accessibility patterns, or larger design decisions.
- Add an ADR under `adr/` when a decision should remain understandable after the
  implementation details have changed.
