---
'@eventuras/ratio-ui-music': minor
---

Add `PianoKeyboard` to `@eventuras/ratio-ui-music`: piano keys that report presses and make no sound.

- `onDown` and `onUp` report a key when a pointer goes down on it and lets go, with the event's own time, one key for each pointer, and `glide` slides from key to key. `onPress` reports a click or Enter and Space. Held keys are let go when the window loses focus, the page is hidden or the keyboard unmounts.
- `layout="playable"` gives every white key a playable width and scrolls sideways when they do not fit, opening on `focusRange` and bringing `reveal` into view. `layout="fit"` shares the width there is.
- One Tab stop: the arrows, Home and End move through the keys, Enter and Space press the focused one.
- `down`, `lit`, `markMiddleC` and `markedRange` say how the keys look, and the `--piano-*` tokens set the colours. The styles are in `music.css`.
