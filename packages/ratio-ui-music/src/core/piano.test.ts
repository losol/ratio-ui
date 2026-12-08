// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { describe, expect, it } from 'vitest';

import { BLACK_KEY_WIDTH, isBlackKey, pianoLayout, pianoRange, whiteKeyCount } from './piano';

const C4 = 60;
const C6 = 84;

/** `x` of one key in a layout. */
const xOf = (from: number, to: number, midi: number) =>
  pianoLayout(from, to).find((key) => key.midi === midi)?.x;

describe('isBlackKey', () => {
  it('knows the five black keys of an octave', () => {
    const black = Array.from({ length: 12 }, (_, i) => C4 + i).filter(isBlackKey);
    expect(black).toEqual([61, 63, 66, 68, 70]);
  });

  it('holds in every octave, down to MIDI 0', () => {
    expect(isBlackKey(1)).toBe(true);
    expect(isBlackKey(0)).toBe(false);
    expect(isBlackKey(C6 + 1)).toBe(true);
    expect(isBlackKey(127)).toBe(false);
  });
});

describe('pianoLayout', () => {
  it('lays out every key from C4 to C6, lowest first', () => {
    const keys = pianoLayout(C4, C6);
    expect(keys.map((key) => key.midi)).toEqual(Array.from({ length: 25 }, (_, i) => C4 + i));
    expect(keys.filter((key) => key.black)).toHaveLength(10);
  });

  it('sets the white keys side by side, one width each', () => {
    const whites = pianoLayout(C4, C6).filter((key) => !key.black);
    expect(whites.map((key) => key.x)).toEqual(Array.from({ length: 15 }, (_, i) => i));
    expect(xOf(C4, C6, 72)).toBe(7); // C5, an octave of seven white keys up
    expect(xOf(C4, C6, C6)).toBe(14);
  });

  it('centres each black key over the gap between its neighbours', () => {
    expect(BLACK_KEY_WIDTH).toBe(0.6);
    // C♯4 over the gap at 1, D♯4 at 2, F♯4 at 4, G♯4 at 5, A♯4 at 6.
    expect(xOf(C4, C6, 61)).toBeCloseTo(0.7);
    expect(xOf(C4, C6, 63)).toBeCloseTo(1.7);
    expect(xOf(C4, C6, 66)).toBeCloseTo(3.7);
    expect(xOf(C4, C6, 68)).toBeCloseTo(4.7);
    expect(xOf(C4, C6, 70)).toBeCloseTo(5.7);
    expect(xOf(C4, C6, 73)).toBeCloseTo(7.7); // C♯5
  });

  it('keeps every key inside the keyboard', () => {
    for (const [from, to] of [
      [C4, C6],
      [61, 70],
      [21, 108],
      [66, 66],
    ] as const) {
      const width = whiteKeyCount(from, to);
      for (const key of pianoLayout(from, to)) {
        expect(key.x).toBeGreaterThanOrEqual(0);
        expect(key.x + (key.black ? BLACK_KEY_WIDTH : 1)).toBeLessThanOrEqual(width);
      }
    }
  });

  it('starts at the white key below when the range starts on a black key', () => {
    const keys = pianoLayout(61, 64); // C♯4 to E4
    expect(keys.map((key) => key.midi)).toEqual([60, 61, 62, 63, 64]);
    expect(keys[0]).toEqual({ midi: 60, black: false, x: 0 });
    expect(keys[1]?.x).toBeCloseTo(0.7);
  });

  it('ends at the white key above when the range ends on a black key', () => {
    const keys = pianoLayout(60, 63); // C4 to D♯4
    expect(keys.map((key) => key.midi)).toEqual([60, 61, 62, 63, 64]);
    expect(keys.at(-1)).toEqual({ midi: 64, black: false, x: 2 });
  });

  it('lays out a single white key', () => {
    expect(pianoLayout(C4, C4)).toEqual([{ midi: 60, black: false, x: 0 }]);
  });

  it('lays out a single black key between its two white keys', () => {
    const keys = pianoLayout(61, 61);
    expect(keys.map((key) => key.midi)).toEqual([60, 61, 62]);
    expect(keys.map((key) => key.black)).toEqual([false, true, false]);
    expect(keys[1]?.x).toBeCloseTo(0.7);
  });

  it('reads a range given highest first', () => {
    expect(pianoLayout(C6, C4)).toEqual(pianoLayout(C4, C6));
  });
});

describe('pianoRange', () => {
  it('leaves a range between two white keys as it is', () => {
    expect(pianoRange(C4, C6)).toEqual({ from: C4, to: C6 });
  });

  it('grows by one key at an end that is a black key', () => {
    expect(pianoRange(61, 70)).toEqual({ from: 60, to: 71 });
  });
});

describe('whiteKeyCount', () => {
  it('counts the white keys of a range', () => {
    expect(whiteKeyCount(C4, C6)).toBe(15);
    expect(whiteKeyCount(21, 108)).toBe(52); // a full 88-key piano
    expect(whiteKeyCount(C4, C4)).toBe(1);
  });

  it('counts the white keys a range on black keys grows to', () => {
    expect(whiteKeyCount(61, 61)).toBe(2);
    expect(whiteKeyCount(61, 70)).toBe(7);
  });

  it('is the number of white keys in the layout', () => {
    for (const [from, to] of [
      [C4, C6],
      [61, 70],
      [48, 63],
    ] as const) {
      expect(whiteKeyCount(from, to)).toBe(
        pianoLayout(from, to).filter((key) => !key.black).length,
      );
    }
  });
});
