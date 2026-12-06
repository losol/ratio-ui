---
'@eventuras/ratio-ui-music': minor
---

Add `Pad` to `@eventuras/ratio-ui-music`: a big button that reports presses and makes no sound, for a tap target or a sampler's pads.

- `onDown` and `onUp` report each pointer as its own press, with the event's own time. The pad captures the pointer, so a finger that slides off still ends its press, and it stays held until every pointer is up. Enter and Space press it too, once for each key down. A press that never gets its release (the window loses focus, the page is hidden, the pad unmounts or is disabled) is let go.
- `held`, `selected` (`aria-pressed`), `dimmed` and `shape` (`square` or `wide`) say how it looks. `focusable={false}` takes it out of the Tab order, and `isDisabled` ignores presses and stays visible.
- A held pad shrinks to 95%, and only changes colour for reduced motion. The `--pad-*` tokens set the colours; the styles are in `music.css`.
