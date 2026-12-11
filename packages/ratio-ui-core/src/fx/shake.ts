// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

// Shake: an element goes side to side and comes to rest, as a head says no.
// Nothing is drawn: the plan is where the element is at each moment, and a
// renderer moves it there.

import type { FxNudge, FxPoint } from './types';

export interface ShakeOptions {
  /** How far the element goes to each side at most, px. At most 16. @default 6 */
  distance: number;
  /** How many times it goes there and back. 1 to 5. @default 3 */
  turns: number;
}

const DEFAULTS: ShakeOptions = { distance: 6, turns: 3 };

const MAX_DISTANCE = 16;
const MAX_TURNS = 5;
/** One turn there and back, ms. Quick enough to read as a refusal, not a wobble. */
const TURN_MS = 120;
/** The time between two offsets of the plan, ms: a frame at 60 Hz. */
const STEP_MS = 16;

const finite = (value: number, fallback: number) => (Number.isFinite(value) ? value : fallback);

/**
 * A shake. `play(shake, { origin: element })` on the web.
 *
 * It says "no" to a reader who sees it move, and nothing to one who does
 * not: say it in words too, in an error message or a live region.
 */
export const shake: FxNudge<ShakeOptions> = Object.freeze<FxNudge<ShakeOptions>>({
  name: 'shake',
  kind: 'nudge',
  nudge(options) {
    const o = { ...DEFAULTS, ...options };
    const distance = Math.min(Math.max(finite(o.distance, DEFAULTS.distance), 0), MAX_DISTANCE);
    const turns = Math.min(Math.max(Math.round(finite(o.turns, DEFAULTS.turns)), 1), MAX_TURNS);
    const duration = turns * TURN_MS;
    if (distance === 0) return { offsets: [], duration: 0 };

    const steps = Math.ceil(duration / STEP_MS);
    const offsets: FxPoint[] = [];
    for (let i = 0; i <= steps; i++) {
      const progress = i / steps;
      // A sine that dies away: widest on the first swing, at rest at the end.
      const x = distance * Math.sin(2 * Math.PI * turns * progress) * (1 - progress);
      offsets.push({ x: i === steps ? 0 : x, y: 0 });
    }
    return { offsets, duration };
  },
});
