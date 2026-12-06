# @eventuras/ratio-ui-music

## 0.1.1

### Patch Changes

- afc5808: `music.css` now states Tailwind's full layer order, `properties, theme, base, components, utilities`. When `music.css` was imported before ratio-ui's or the app's Tailwind CSS, Tailwind's `properties` layer landed above `utilities`, so its fallback defaults for `--tw-*` variables could override utilities such as `shadow-md` in older Safari and Firefox, where Tailwind sets those defaults without `@property`.

## 0.1.0

### Minor Changes

- a129f40: Add `BeatIndicator` to `@eventuras/ratio-ui-music`: a dot and the numbers of a bar, with the beat now filled.
  
  - `current` lights the beat's number, `beats` sets how many, and `countIn` gives the count-in its own colour. The dot takes the `--beat-*` colours: accent on beat 1, and `--beat-off` while stopped.
  - `onBeat` pulses the dot on a beat (1.25 times its size, 1.5 on beat 1, over 100 ms). `still`, and reduced motion, only change its colour.
  - The visuals are hidden from assistive technology. One visually hidden span says the beat, through `labels.beat`; it is not a live region.
- b9563ee: Add `Pad` to `@eventuras/ratio-ui-music`: a big button that reports presses and makes no sound, for a tap target or a sampler's pads.
  
  - `onDown` and `onUp` report each pointer as its own press, with the event's own time. The pad captures the pointer, so a finger that slides off still ends its press, and it stays held until every pointer is up. Enter and Space press it too, once for each key down. A press that never gets its release (the window loses focus, the page is hidden, the pad unmounts or is disabled) is let go.
  - `held`, `selected` (`aria-pressed`), `dimmed` and `shape` (`square` or `wide`) say how it looks. `focusable={false}` takes it out of the Tab order, and `isDisabled` ignores presses and stays visible.
  - A held pad shrinks to 95%, and only changes colour for reduced motion. The `--pad-*` tokens set the colours; the styles are in `music.css`.
- 9f30c3c: Add `PianoKeyboard` to `@eventuras/ratio-ui-music`: piano keys that report presses and make no sound.
  
  - `onDown` and `onUp` report a key when a pointer goes down on it and lets go, with the event's own time, one key for each pointer, and `glide` slides from key to key. `onPress` reports a click or Enter and Space. Held keys are let go when the window loses focus, the page is hidden or the keyboard unmounts.
  - `layout="playable"` gives every white key a playable width and scrolls sideways when they do not fit, opening on `focusRange` and bringing `reveal` into view. `layout="fit"` shares the width there is.
  - One Tab stop: the arrows, Home and End move through the keys, Enter and Space press the focused one.
  - `down`, `lit`, `markMiddleC` and `markedRange` say how the keys look, and the `--piano-*` tokens set the colours. The styles are in `music.css`.
- a129f40: Add `PlayToggle` to `@eventuras/ratio-ui-music`: a button that starts and stops the music, built on ratio-ui's `Button`.
  
  - It shows the primary style with ▶ and "Play" while stopped, and the secondary style with ■ and "Stop" while playing. The words are set by `labels`.
  - It has no `aria-pressed`: the words say what a press does. `onPress` and `isDisabled` are Button's own.
- fdab43b: Add `Scope` to `@eventuras/ratio-ui-music`: an oscilloscope that draws the samples `read` hands it, and makes no sound.
  
  - Draws a canvas on `requestAnimationFrame` at the device's pixel ratio, sized to its CSS box. `trigger="rising"` starts the trace at an upward zero crossing so a held note stands still; `trigger="free"` starts at the first sample. `gain` scales the trace and `window` sets how many samples fit across.
  - The loop stops while the canvas is off screen or the page is hidden, and when the scope unmounts. `paused` stops calling `read` and keeps the last frame.
  - The trace keeps moving under reduced motion, as it is live data; set `paused` to stop it.
  - The `--scope-*` tokens set the colours, now from `--border-1`. The styles are in `music.css`.
- 14d9514: New package `@eventuras/ratio-ui-music` (alpha): presentational music controls. This first part has the shared maths and the tokens; the components follow.
  
  - `@eventuras/ratio-ui-music/core` has no React and no DOM. `pressTime` reads when a press happened from the event's own `timeStamp`. `pianoLayout`, `pianoRange`, `isBlackKey` and `whiteKeyCount` place the keys of a piano. `centredScroll` and `scrollIntoBox` say where a keyboard scrolls to. `scopeTrigger` finds where a scope starts its trace.
  - `@eventuras/ratio-ui-music/music.css` is plain compiled CSS with the `--piano-*`, `--pad-*`, `--scope-*` and `--beat-*` tokens. Each falls back to a Ratio UI token and can be set per scope.

### Patch Changes

- fa6efa8: Put the component styles of `@eventuras/ratio-ui-music` in the `components` cascade layer, and keep a dimmed `Pad` readable.
  
  - `music.css` imports each component's stylesheet into `@layer components`, below Tailwind's `utilities`, so a utility in a `className` (`<Scope className="h-48" />`) and the app's own unlayered CSS override the defaults. It states the layer order `theme, base, components, utilities` itself, so the order holds when `music.css` is imported first or alone. The tokens stay unlayered.
  - A dimmed `Pad` is no longer drawn at half opacity. Its face drops to the page's surface and its border is dashed, while its text keeps a 4.5:1 contrast: a dimmed pad is still pressable. Held and selected still show on it. New tokens: `--pad-dimmed-face` and `--pad-dimmed-text`.
- a870416: `PianoKeyboard`: Enter and Space hold the focused key for as long as they are held, as a pointer does.
  
  - Enter or Space going down on the focused key calls `onDown` (`source` `key:Enter` or `key:Space`, `pointerType` `keyboard`, `at` the event's own time), and coming up calls `onUp` with the same source. A key that repeats is one press. The held key shows `data-down` on its own.
  - The held key is let go when focus leaves it (an arrow moves on, Tab leaves), and when the window loses focus, the page is hidden, or the keyboard unmounts or is disabled.
  - With `onDown`, every press goes to `onDown` and `onUp`, and `onPress` is no longer called for Enter, Space or assistive technology, so one press is never reported twice. A click from assistive technology is `onDown` and `onUp` at once (`key:Click`). Without `onDown`, Enter and Space still reach `onPress` through their click.
  - A key a pointer holds is now let go too when the keyboard is disabled, as in `Pad`.
