# @eventuras/ratio-ui-music

> ⚠️ **Alpha.** Experimental and unstable — the API may change or be removed
> without notice, and it is meant to be published under the `alpha` npm
> dist-tag. Pin an exact version if you depend on it.
>
> **Not on npm yet.** The repository has no publish workflow for this package,
> so a release tags it but does not publish it, and the install command below
> fails until one is added.

Presentational music controls for [Ratio UI](https://github.com/losol/ratio-ui): piano keys, pads, a scope, a beat indicator. The controls draw and report presses. They make no sound: no Web Audio, no Web MIDI and no scheduler. State comes in through props and changes go out through callbacks.

**What is here now:** `PianoKeyboard`, `Pad`, `Scope`, `BeatIndicator`, `PlayToggle`, the shared maths in `@eventuras/ratio-ui-music/core`, and the stylesheet `music.css`.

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

The component styles are in the `components` cascade layer, so Tailwind utilities in a `className` (`<Scope className="h-48" />`) and the app's own unlayered CSS override them. The tokens are not in a layer, like Ratio UI's own.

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
| Pad | `--pad-face`, `--pad-border`, `--pad-text`, `--pad-held`, `--pad-held-text`, `--pad-selected-border`, `--pad-dimmed-face`, `--pad-dimmed-text`, `--pad-radius` |
| Scope | `--scope-line`, `--scope-grid`, `--scope-face`, `--scope-border` |
| Beat | `--beat-accent`, `--beat-count-in`, `--beat-on`, `--beat-off`, `--beat-lit-text` |

The defaults are provisional until the component each group belongs to is added.

## `PianoKeyboard`

A piano keyboard that draws its keys and reports presses. It keeps no state beyond which pointer or key (Enter, Space) holds which key: the app says which keys are `down` and `lit`.

```tsx
import { PianoKeyboard } from '@eventuras/ratio-ui-music/PianoKeyboard';

const [held, setHeld] = useState<number[]>([]);

<PianoKeyboard
  aria-label="Piano"
  from={48}
  to={72}
  down={held}
  glide
  onDown={(midi) => {
    synth.noteOn(midi);
    setHeld((keys) => [...keys, midi]);
  }}
  onUp={(midi) => {
    synth.noteOff(midi);
    setHeld((keys) => keys.filter((key) => key !== midi));
  }}
/>;
```

Needs `music.css`. The component is a client component.

### Presses

| Callback | When |
| --- | --- |
| `onDown(midi, press)` | A pointer goes down on a key, or slides onto it with `glide`. Enter or Space goes down on the focused key (`source` `key:Enter` or `key:Space`). Assistive technology activates a key (`key:Click`, with its `onUp` at once). |
| `onUp(midi, press)` | That pointer lets go, leaves the key or is cancelled; that Enter or Space comes up, or focus leaves the key. Also when the window loses focus, the page is hidden, or the keyboard unmounts or is disabled, so a key never hangs. |
| `onPress(midi, press)` | Only without `onDown`: a key is clicked, or the focused key is activated with Enter or Space. When `onDown` is given, every press goes to `onDown` and `onUp`, and `onPress` is not called. |

`press` is a `MusicPress`, and its `at` is the event's own time.

- **An instrument** listens to `onDown` and `onUp`: a note starts when the pointer, or Enter or Space, goes down, not on release, and lasts as long as it is held. One press is one `onDown` and one `onUp`, never an `onPress` as well.
- **A game that asks for a key** listens to `onPress` alone. A click comes on release, and the browser makes none when a touch turns into a scroll, so a finger that pans the keyboard answers nothing.

Each pointer holds its own key, so several fingers play several keys. Only the primary mouse button presses.

With `glide`, a pointer that is held and slides onto another key presses it and lets go of the one it left. A finger then plays along the keys instead of scrolling them sideways (`touch-action: pan-y`), so a keyboard that glides is best one that fits. A held key that leaves the keyboard because the range changed is let go.

### Layout

- `layout="playable"` (default): each white key is between `keyWidth.min` (44) and `keyWidth.max` (72) px wide. When the keys do not all fit, the keyboard scrolls sideways, shows `labels.scrollHint` and reports it through `onOverflowChange`.
- `layout="fit"`: the keys share the width there is.
- `size`: `md` (default) or `sm`, the height of the keys.
- A scrolling keyboard opens with `focusRange` in the middle, and again when the range changes. `reveal` brings one key into view with a white key of room on each side, moving no further than it must.
- A range that starts or ends on a black key also gets the white key outside it.

`className` and `testId` go on the root, which is the box that scrolls. The box keeps 4 px of padding around the keys for the focus ring.

### Looks

- `down`: the keys held down. They darken and go 3 px down. With `still`, or for a player who asks for reduced motion, they only darken. A key that Enter or Space holds shows down on its own, as `data-down` like the keys in `down`. `--piano-down` colours a key the player is pressing now; a key the app lights takes the colour of its `lit` tone.
- `lit`: keys to light, each `{ midi, tone }` with tone `right`, `wrong`, `primary` or `accent`.
- `markMiddleC` puts a dot on middle C. `markedRange` marks a stretch of keys along their top edge.
- `keyLabel(midi)` is what a key shows. `keyName(midi)` is its accessible name, by default English (`C4`, `F sharp 3`). Both are callbacks, so an app names notes its own way.

### Keyboard and assistive technology

The keyboard is a `role="group"` of buttons and one Tab stop. Left and Right move through the keys in pitch order, Home and End go to the ends, and the focused key scrolls into view. Keys carry no `aria-pressed`: a held key is not a toggle.

Enter or Space holds the focused key for as long as it is held, as a pointer does: one `onDown` when it goes down and one `onUp` when it comes up, however long it repeats. Enter and Space held together are two presses. The held key is let go when focus leaves it (an arrow moves on, Tab leaves), and, like a pointer's, when the window loses focus, the page is hidden, or the keyboard unmounts or is disabled. With `onDown`, their click is prevented so the press is not reported twice; without it, the click reports the press to `onPress` as before.

### Markup to rely on

`data-midi`, `data-key-name`, `data-lit`, `data-down` (`moved` or `still`) and `data-black` on each key; `{testId}-scroll-hint` and `{testId}-middle-c`.

## `Scope`

An oscilloscope: it draws the samples `read` hands it on a canvas, one frame per animation frame. It owns no audio and makes no sound.

```tsx
import { Scope } from '@eventuras/ratio-ui-music/Scope';

// `analyser` is an AnalyserNode the app owns.
<Scope
  aria-label="Output waveform"
  read={(into) => {
    if (!analyser) return false;
    analyser.getFloatTimeDomainData(into);
    return true;
  }}
  gain={1 / 0.3}
  className="h-32"
/>;
```

Needs `music.css`. The component is a client component.

| Prop | |
| --- | --- |
| `read(into)` | Fills `into` with the latest samples and returns true. Returns false when there is nothing yet: the scope draws a flat line. |
| `bufferSize` | Length of `into`. Default 2048. |
| `window` | Samples drawn across the width, after the trigger. Default 1024. |
| `gain` | Multiplier before drawing. Default 1. The trace is clamped to ±1, at 90% of the half-height. |
| `trigger` | `rising` (default) starts the trace at an upward zero crossing, searched in the first `bufferSize - window` samples with `scopeTrigger`, so a held note stands still. `free` starts at the first sample. |
| `paused` | Stops calling `read` and keeps the last frame. |

- The canvas is sized to its CSS box at the device's pixel ratio, with a `ResizeObserver` where there is one. Its height comes from `className`; the default is 8rem.
- The colours (`--scope-line`, `--scope-grid`) are read from the computed style every 60 frames, so a theme change shows within a second, and a frame costs no style lookup.
- The loop stops while the canvas is off screen (`IntersectionObserver`, where there is one) or the page is hidden, starts again when either ends, and stops on unmount.
- The canvas is `role="img"` with your `aria-label` and is not focusable.
- **Reduced motion:** the trace is live data, not decoration, so it keeps drawing when the player asks for reduced motion. An app that wants it still sets `paused`.

## `BeatIndicator`

A dot and the numbers of a bar, with the beat now filled. It keeps no state: the app says which beat is heard.

```tsx
import { BeatIndicator } from '@eventuras/ratio-ui-music/BeatIndicator';

<BeatIndicator beats={4} current={beat} onBeat={beatNow} />;
```

Needs `music.css`.

- `beats`: how many numbers, 1 to `beats`. Use 3 in a waltz.
- `current`: the beat heard now, 1-based. `null` while stopped: nothing is lit and nothing is said.
- `onBeat`: true on the instant of a beat, not its subdivisions. The dot pulses: 1.25 times its size, or 1.5 on beat 1, over 100 ms. Set it for one render per beat.
- `countIn`: the count-in before the line, in its own colour.
- `still`: the dot does not scale; it changes colour, and the lit number carries the beat.

The visuals are hidden from assistive technology. One visually hidden span says the beat (`labels.beat`, by default `Beat 2`). It is not a live region, so a screen reader does not announce every beat. Reduced motion stops the pulse on its own, and the dot still changes colour.

Colours are the `--beat-*` tokens. `data-beat` on the root holds the beat now (absent while stopped), `data-count-in` marks the count-in, and `data-pulse="beat"` or `"accent"` is on the dot for a pulse.

## `PlayToggle`

A button that starts and stops the music, built on Ratio UI's `Button`. It needs Ratio UI's stylesheet and `@eventuras/ratio-ui` as a peer.

```tsx
import { PlayToggle } from '@eventuras/ratio-ui-music/PlayToggle';

<PlayToggle playing={playing} onPress={() => setPlaying((on) => !on)} />;
```

- The primary style with ▶ and `Play` while stopped; the secondary style with ■ and `Stop` while playing. `labels` sets the words.
- No `aria-pressed`: the words already say what a press does.
- `onPress`, `isDisabled` and `size` are Button's own. The toggle has no motion.

## `Pad`

A big button that reports a press when it goes down and again when it lets go: a tap target, or one pad of a sampler. It keeps no state beyond which pointers hold it: the app says what is `held`, `selected` and `dimmed`.

```tsx
import { Pad } from '@eventuras/ratio-ui-music/Pad';

<Pad
  aria-label="1 Ferry horn"
  corner="1"
  selected={shaping === 1}
  held={midiDown.has(36)}
  onDown={() => sampler.start(1)}
  onUp={() => sampler.stop(1)}
>
  Ferry horn
</Pad>;
```

Needs `music.css`. The component is a client component.

### Presses

| Callback | When |
| --- | --- |
| `onDown(press)` | A pointer goes down on the pad (the primary button for a mouse), or Enter or Space does. `source` is `pointer:<id>` or `key:<code>`. |
| `onUp(press)` | That pointer lets go or is cancelled, or the key comes up. Also when the window loses focus, the page is hidden, the pad unmounts or is disabled, so a press never hangs. |

Each pointer is its own press, with its own `onDown` and `onUp`: two fingers are two presses, and the pad shows held until both are up. The pad captures the pointer, so a finger that slides off still ends its press on the pad. A key that repeats presses once. Assistive technology that activates the pad without a pointer or a key gets one `onDown` and one `onUp` with `source: 'key:Click'`.

### Looks

- `shape="square"` (the default) is a grid's pad, with aspect ratio 1. `shape="wide"` is a full-width tap target, at least 120 px tall and 140 px from the `sm` breakpoint.
- `held` shows the pad held for a press that does not come from its own pointers. `selected` is the one pad chosen among several, and sets `aria-pressed`: a pad whose `selected` is never given sets none. `dimmed` is a pad that is present and quiet, and still pressable: its face drops to the page's surface and its border is dashed, while its text keeps its contrast.
- `corner` is a small text in the corner: the pad's number or key. It is read ahead of the text.
- A held pad shrinks to 95%. With `prefers-reduced-motion: reduce` only its colour changes.
- The `--pad-*` tokens set the colours. The styles are in `music.css`.

### Keyboard and assistive technology

- The pad is a `<button type="button">`. With focus, Enter and Space press it, and the default is prevented so that no click follows. `focusable={false}` takes it out of the Tab order (`tabindex="-1"`), for an app that listens to the keys on the window.
- `isDisabled` sets `aria-disabled`, ignores presses and stays visible.
- Name it with its text, or with `aria-label` when the text is not enough. The label must contain the visible text, corner first (WCAG 2.5.3): `1 Ferry horn`.

### Markup to rely on

`data-held` is on the root while the pad is held, by a pointer, a key or the `held` prop. `data-testid` is `testId`.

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
