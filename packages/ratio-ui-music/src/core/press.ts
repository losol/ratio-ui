// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

/**
 * Where a press came from, so that a release finds its press: a pointer by
 * its `pointerId`, a key by its `KeyboardEvent.code`.
 */
export type PressSource = `pointer:${number}` | `key:${string}`;

/** What a press or release callback is handed. */
export interface MusicPress {
  /**
   * The event's own time in ms on `performance.now()`'s clock: its
   * `timeStamp` as {@link pressTime} reads it, never the time the handler
   * happened to run.
   */
  at: number;
  source: PressSource;
  pointerType: 'mouse' | 'pen' | 'touch' | 'keyboard';
}

/** A stamp further than this from now is on another clock. */
const MAX_STAMP_DRIFT_MS = 10_000;

/** Now, on `performance.now()`'s clock. `Date.now()` where there is no such clock. */
function now(): number {
  return typeof performance === 'undefined' ? Date.now() : performance.now();
}

/**
 * When an event happened, in ms on `performance.now()`'s clock.
 *
 * That is the event's own `timeStamp`, so a busy main thread does not make a
 * tap late: the stamp is set when the input arrives, not when the handler
 * runs. Falls back to now when the stamp is missing, zero, not a finite
 * number, or more than 10 s from now. Old browsers stamped events in epoch
 * ms, and such a stamp is on the wrong clock.
 *
 * Exported for an app that listens to its own keys (Space on the window) and
 * wants the same time its presses carry.
 *
 * @beta
 */
export function pressTime(event: { timeStamp?: number } | null | undefined): number {
  const current = now();
  const stamp = event?.timeStamp;
  if (typeof stamp !== 'number' || !Number.isFinite(stamp) || stamp <= 0) return current;
  return Math.abs(current - stamp) > MAX_STAMP_DRIFT_MS ? current : stamp;
}
