---
'@eventuras/ratio-ui-music': patch
---

`PianoKeyboard`: Enter and Space hold the focused key for as long as they are held, as a pointer does.

- Enter or Space going down on the focused key calls `onDown` (`source` `key:Enter` or `key:Space`, `pointerType` `keyboard`, `at` the event's own time), and coming up calls `onUp` with the same source. A key that repeats is one press. The held key shows `data-down` on its own.
- The held key is let go when focus leaves it (an arrow moves on, Tab leaves), and when the window loses focus, the page is hidden, or the keyboard unmounts or is disabled.
- With `onDown`, every press goes to `onDown` and `onUp`, and `onPress` is no longer called for Enter, Space or assistive technology, so one press is never reported twice. A click from assistive technology is `onDown` and `onUp` at once (`key:Click`). Without `onDown`, Enter and Space still reach `onPress` through their click.
- A key a pointer holds is now let go too when the keyboard is disabled, as in `Pad`.
