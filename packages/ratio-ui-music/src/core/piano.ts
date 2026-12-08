// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

/** One key of a piano range, as {@link pianoLayout} places it. */
export interface PianoKeyLayout {
  /** MIDI note number: 60 is middle C. */
  midi: number;
  black: boolean;
  /** Left edge, in white-key widths from the left edge of the range. */
  x: number;
}

/** Width of a black key, in white-key widths. */
export const BLACK_KEY_WIDTH = 0.6;

/** Pitch classes of the black keys: C♯, D♯, F♯, G♯ and A♯. */
const BLACK_PITCH_CLASSES = new Set([1, 3, 6, 8, 10]);

/**
 * Whether a MIDI note is a black key.
 *
 * @beta
 */
export const isBlackKey = (midi: number): boolean =>
  BLACK_PITCH_CLASSES.has(((Math.round(midi) % 12) + 12) % 12);

/**
 * The range a keyboard draws for `from`–`to`: whole notes, lowest first, and
 * ending on white keys at both ends.
 *
 * A black key sits over the gap between two white keys, so a range that
 * stopped on one would leave half of it hanging outside the keyboard. Such a
 * range grows outwards by one key instead: `from` on a black key starts at
 * the white key below it, `to` on a black key ends at the white key above.
 *
 * @beta
 */
export function pianoRange(from: number, to: number): { from: number; to: number } {
  let low = Math.round(Math.min(from, to));
  let high = Math.round(Math.max(from, to));
  if (isBlackKey(low)) low -= 1;
  if (isBlackKey(high)) high += 1;
  return { from: low, to: high };
}

/**
 * How many white keys a keyboard for `from`–`to` has. That is also its
 * width in white-key widths. Counted over {@link pianoRange}, so a range
 * that ends on a black key counts the white key beside it.
 *
 * @beta
 */
export function whiteKeyCount(from: number, to: number): number {
  const range = pianoRange(from, to);
  let count = 0;
  for (let midi = range.from; midi <= range.to; midi += 1) if (!isBlackKey(midi)) count += 1;
  return count;
}

/**
 * The keys from `from` to `to` inclusive, lowest first, laid out as on a
 * piano. White keys sit side by side, one width each. A black key is
 * {@link BLACK_KEY_WIDTH} wide and centred over the gap between its
 * neighbours.
 *
 * The layout covers {@link pianoRange}: a range that starts or ends on a
 * black key also gets the white key outside it, so the first key is always a
 * white key at `x: 0` and no key reaches past {@link whiteKeyCount}.
 *
 * @beta
 */
export function pianoLayout(from: number, to: number): PianoKeyLayout[] {
  const range = pianoRange(from, to);
  const keys: PianoKeyLayout[] = [];
  let whites = 0;
  for (let midi = range.from; midi <= range.to; midi += 1) {
    if (isBlackKey(midi)) {
      keys.push({ midi, black: true, x: whites - BLACK_KEY_WIDTH / 2 });
    } else {
      keys.push({ midi, black: false, x: whites });
      whites += 1;
    }
  }
  return keys;
}
