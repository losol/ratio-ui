// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { describe, expect, it } from 'vitest';

import { scopeTrigger } from './scope';

const SIZE = 2048;
const WINDOW = 1024;

/** A sine of `period` samples, starting `phase` of a turn into its cycle. */
const sine = (period: number, phase = 0) =>
  Float32Array.from({ length: SIZE }, (_, i) => Math.sin(2 * Math.PI * (i / period + phase)));

describe('scopeTrigger', () => {
  it('finds the first upward zero crossing of a sine', () => {
    // Starts just past its peak: falls through zero, then rises through it
    // between samples 74 and 75.
    const samples = sine(100, 0.255);
    const at = scopeTrigger(samples, WINDOW);
    expect(at).toBe(75);
    expect(samples[at - 1]).toBeLessThan(0);
    expect(samples[at]).toBeGreaterThanOrEqual(0);
  });

  it('starts every frame of a steady tone at the same point of its cycle', () => {
    const first = sine(100, 0.255);
    const later = sine(100, 0.6);
    expect(later[scopeTrigger(later, WINDOW)]).toBeCloseTo(
      first[scopeTrigger(first, WINDOW)] ?? Number.NaN,
      1,
    );
  });

  it('returns 0 for silence', () => {
    expect(scopeTrigger(new Float32Array(SIZE), WINDOW)).toBe(0);
  });

  it('returns 0 for a wave that never crosses zero', () => {
    const lifted = sine(100).map((sample) => sample + 2);
    expect(scopeTrigger(lifted, WINDOW)).toBe(0);
    const falling = Float32Array.from({ length: SIZE }, (_, i) => 1 - i / 100);
    expect(scopeTrigger(falling, WINDOW)).toBe(0);
  });

  it('leaves room for the window after the crossing', () => {
    // One crossing only, too late for 1024 samples to follow it.
    const late = Float32Array.from({ length: SIZE }, (_, i) => (i < 1500 ? -1 : 1));
    expect(scopeTrigger(late, WINDOW)).toBe(0);
    const inTime = Float32Array.from({ length: SIZE }, (_, i) => (i < 1023 ? -1 : 1));
    expect(scopeTrigger(inTime, WINDOW)).toBe(1023);
    const tooLate = Float32Array.from({ length: SIZE }, (_, i) => (i < 1024 ? -1 : 1));
    expect(scopeTrigger(tooLate, WINDOW)).toBe(0);
  });

  it('returns 0 for a buffer no longer than the window', () => {
    expect(scopeTrigger(sine(100).slice(0, WINDOW), WINDOW)).toBe(0);
    expect(scopeTrigger([], WINDOW)).toBe(0);
  });

  it('reads a plain array as well as a typed one', () => {
    expect(scopeTrigger([-1, -1, 1, 1, 1, 1], 2)).toBe(2);
  });
});
