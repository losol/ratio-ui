---
'@eventuras/ratio-ui-music': minor
---

Add `PlayToggle` to `@eventuras/ratio-ui-music`: a button that starts and stops the music, built on ratio-ui's `Button`.

- It shows the primary style with ▶ and "Play" while stopped, and the secondary style with ■ and "Stop" while playing. The words are set by `labels`.
- It has no `aria-pressed`: the words say what a press does. `onPress` and `isDisabled` are Button's own.
