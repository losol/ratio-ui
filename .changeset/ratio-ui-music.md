---
'@eventuras/ratio-ui-music': minor
---

New package `@eventuras/ratio-ui-music` (alpha): presentational music controls. This first part has the shared maths and the tokens; the components follow.

- `@eventuras/ratio-ui-music/core` has no React and no DOM. `pressTime` reads when a press happened from the event's own `timeStamp`. `pianoLayout`, `pianoRange`, `isBlackKey` and `whiteKeyCount` place the keys of a piano. `centredScroll` and `scrollIntoBox` say where a keyboard scrolls to. `scopeTrigger` finds where a scope starts its trace.
- `@eventuras/ratio-ui-music/music.css` is plain compiled CSS with the `--piano-*`, `--pad-*`, `--scope-*` and `--beat-*` tokens. Each falls back to a Ratio UI token and can be set per scope.
