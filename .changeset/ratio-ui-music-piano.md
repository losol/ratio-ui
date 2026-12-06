---
'@eventuras/ratio-ui-music': minor
---

Add `PianoKeyboard` to `@eventuras/ratio-ui-music`: piano keys that report presses and make no sound.

- Presses are reported on pointer down with the event's own time (`onDown`, `onUp`, `onPress`), one key for each pointer, with `glide` for sliding from key to key. Held keys are let go when the window loses focus, the page is hidden or the keyboard unmounts.
- `layout="playable"` gives every white key a playable width and scrolls sideways when they do not fit, opening on `focusRange` and bringing `reveal` into view. `layout="fit"` shares the width there is.
- One Tab stop: the arrows, Home and End move through the keys, Enter and Space press the focused one.
- `down`, `lit`, `markMiddleC` and `markedRange` say how the keys look, and the `--piano-*` tokens set the colours. The styles are in `music.css`.
