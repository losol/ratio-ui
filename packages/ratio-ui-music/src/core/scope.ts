// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

/**
 * Where an oscilloscope starts drawing so that a steady tone stands still:
 * the index of the first upward zero crossing (a sample below zero followed
 * by one at or above it) in the first `samples.length - window` samples, so
 * that `window` samples follow it. 0 when there is none: silence, a wave
 * that never crosses, or a buffer no longer than the window.
 *
 * @beta
 */
export function scopeTrigger(samples: ArrayLike<number>, window: number): number {
  const searchEnd = samples.length - window;
  for (let i = 1; i < searchEnd; i += 1) {
    if ((samples[i - 1] ?? 0) < 0 && (samples[i] ?? 0) >= 0) return i;
  }
  return 0;
}
