# @eventuras/ratio-ui-music

> ⚠️ **Alpha.** Experimental and unstable — the API may change or be removed
> without notice, and it is published under the `alpha` npm dist-tag. Pin an
> exact version if you depend on it.

Presentational music controls for [Ratio UI](https://github.com/losol/ratio-ui): piano keys, pads, a scope, a beat indicator. The controls draw and report presses. They make no sound: no Web Audio, no Web MIDI and no scheduler. State comes in through props and changes go out through callbacks.

**What is here now:** the shared maths in `@eventuras/ratio-ui-music/core`, and the colour tokens in `music.css`. The components (`PianoKeyboard`, `Pad`, `Scope`, `BeatIndicator`, `PlayToggle`) are not in the package yet.

## Installation

```bash
pnpm add @eventuras/ratio-ui-music@alpha
```

React 19 and `@eventuras/ratio-ui` are peer dependencies.

## Styles

The package ships plain, compiled CSS. It contains no Tailwind classes, so an app does not point Tailwind at `node_modules`. The stylesheet reads Ratio UI's tokens, so import it after Ratio UI's own:

```css
@import '@eventuras/ratio-ui/ratio-ui.css';
@import '@eventuras/ratio-ui-music/music.css';
```

`music.css` holds the tokens and, as they arrive, the styles of every component. `@eventuras/ratio-ui-music/tokens/music.css` is the tokens alone.

### Tokens

Each token falls back to a Ratio UI token, so the controls follow the page's theme. Each is declared on `:root`, `.surface-light` and `.surface-dark`, so it can be set per scope and an instrument panel restyles its controls without a component variant:

```css
.rack {
  --scope-line: var(--accent);
  --pad-held: var(--accent);
}
```

| Group | Tokens |
| --- | --- |
| Piano | `--piano-white`, `--piano-white-text`, `--piano-black`, `--piano-black-text`, `--piano-border`, `--piano-down`, `--piano-right`, `--piano-right-text`, `--piano-wrong`, `--piano-wrong-text`, `--piano-primary`, `--piano-accent`, `--piano-mark` |
| Pad | `--pad-face`, `--pad-border`, `--pad-text`, `--pad-held`, `--pad-held-text`, `--pad-selected-border`, `--pad-radius` |
| Scope | `--scope-line`, `--scope-grid`, `--scope-face`, `--scope-border` |
| Beat | `--beat-accent`, `--beat-count-in`, `--beat-on`, `--beat-off`, `--beat-lit-text` |

The defaults are provisional until the component each group belongs to is added.

## `@eventuras/ratio-ui-music/core`

The maths the controls share, with no React and no DOM: it runs on a server, and a renderer other than the web can draw the same keys from it.

A React Native app can install the package for `/core` alone. `@eventuras/ratio-ui` and `react-dom` are optional peers, so it brings no web dependencies with it; the components need both, and a web app that uses them installs them anyway.

```ts
import {
  centredScroll,
  isBlackKey,
  pianoLayout,
  pianoRange,
  pressTime,
  scopeTrigger,
  scrollIntoBox,
  whiteKeyCount,
  BLACK_KEY_WIDTH,
  type MusicPress,
  type PianoKeyLayout,
  type PressSource,
} from '@eventuras/ratio-ui-music/core';
```

### Press time

Every press and release the controls report carries a `MusicPress`: when it happened (`at`), where it came from (`source`, such as `pointer:3` or `key:Space`) and the `pointerType`.

`at` is the event's own `timeStamp` on `performance.now()`'s clock, not the time the handler ran, so a busy main thread does not make a tap late. `pressTime(event)` is the function that reads it. It returns now when the stamp is missing, zero, or more than 10 s from now (old browsers stamped events in epoch ms). Use it for keys an app listens to itself:

```ts
window.addEventListener('keydown', (event) => {
  if (event.code === 'Space' && !event.repeat) tap(pressTime(event));
});
```

### Piano layout

`pianoLayout(from, to)` returns the keys of a MIDI range, lowest first, each with its left edge `x` in white-key widths. White keys sit side by side. A black key is `BLACK_KEY_WIDTH` (0.6) wide and centred over the gap between its neighbours.

```ts
pianoLayout(60, 64);
// [ { midi: 60, black: false, x: 0 },   C4
//   { midi: 61, black: true,  x: 0.7 }, C♯4
//   { midi: 62, black: false, x: 1 },   D4
//   { midi: 63, black: true,  x: 1.7 }, D♯4
//   { midi: 64, black: false, x: 2 } ]  E4
whiteKeyCount(60, 64); // 3, the width of the keyboard in white keys
```

**A range that starts or ends on a black key grows by one key at that end**, to the white key outside it. Half a black key would otherwise hang outside the keyboard. `pianoRange(from, to)` returns the range that is drawn, and `whiteKeyCount` counts over it:

```ts
pianoRange(61, 70); // { from: 60, to: 71 }
```

### Scrolling a keyboard

A keyboard wider than its box scrolls. Both functions take the box's measures and a stretch of the content as shares of its width, 0–1, and return a `scrollLeft`:

- `centredScroll(box, start, end)` centres the stretch. A stretch wider than the box is shown from its start.
- `scrollIntoBox(box, start, end)` brings the stretch wholly into view and moves no further than it must.

Neither scrolls past either end of the content.

### Scope trigger

`scopeTrigger(samples, window)` returns the index of the first upward zero crossing that leaves room for `window` samples after it, or 0 when there is none. A scope that starts its trace there holds a steady tone still.

## License

MPL-2.0
