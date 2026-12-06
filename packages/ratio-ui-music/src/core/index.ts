// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

// `@eventuras/ratio-ui-music/core` — the maths the music controls share: when
// a press happened, where the keys of a piano sit, where a keyboard scrolls
// to, and where a scope starts its trace. No React and no DOM, so a renderer
// that has neither can draw the same keys.

export { pressTime, type MusicPress, type PressSource } from './press';
export {
  BLACK_KEY_WIDTH,
  isBlackKey,
  pianoLayout,
  pianoRange,
  whiteKeyCount,
  type PianoKeyLayout,
} from './piano';
export { centredScroll, scrollIntoBox, type ScrollBox, type ScrolledBox } from './scroll';
export { scopeTrigger } from './scope';
