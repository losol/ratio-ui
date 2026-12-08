---
'@eventuras/ratio-ui': patch
---

Accessibility fixes from a code review. Screen readers now announce these components correctly, and keyboard focus is visible in Windows High Contrast:

- `SplitButton`: the chevron button that opens the menu is named "More actions". Set your own text with the new optional `labels.more`.
- `RadioGroup`: the group is a `radiogroup` named by `label`. With `error`, it is `aria-invalid` and the error message describes it. Each radio is named by its option label only, and the option's `description` and `price` describe it.
- `Checkbox`: a direct `Checkbox.Description` child now describes the checkbox through `aria-describedby`, together with any `aria-describedby` you pass.
- `ProgressBar`: the visible `label` names the progress bar. Without a label, name it with the new optional `aria-label`.
- `Switch`: the `description` describes the switch and is no longer part of its accessible name.
- `PageOverlay`: no longer sets `aria-modal`, because it does not move or hold focus. Name it with the new optional `aria-labelledby` or `aria-label`. `SessionWarning` names its overlay by its title.
- `Counter`: at `minValue` or `maxValue` the − or + button is `aria-disabled` and ignores presses. It keeps keyboard focus instead of dropping it to the page. A disabled `Counter` (`isDisabled`) still disables both buttons.
- Focus rings: components no longer use `outline-none` alone. Focused elements use Tailwind's `outline-hidden`, so a focus outline still shows in forced-colors mode, where the box-shadow ring is dropped. Nothing changes in normal colour mode.
