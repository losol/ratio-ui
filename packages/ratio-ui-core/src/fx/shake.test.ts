// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { describe, expect, it } from 'vitest';
import { fxRandom, shake } from './index';

const random = fxRandom(1);
const xs = (options: Parameters<typeof shake.nudge>[0] = {}) =>
  shake.nudge(options, random).offsets.map((offset) => offset.x);
/** How many times the element crosses its resting place. */
const crossings = (values: number[]) => {
  const sides = values.filter((x) => Math.abs(x) > 1e-9).map(Math.sign);
  return sides.filter((side, i) => i > 0 && side !== sides[i - 1]).length;
};

describe('shake', () => {
  it('is a nudge that cannot be edited', () => {
    expect(shake.kind).toBe('nudge');
    expect(Object.isFrozen(shake)).toBe(true);
  });

  it('starts and ends at rest, and only moves sideways', () => {
    const plan = shake.nudge({}, random);
    expect(plan.duration).toBe(360);
    expect(plan.offsets[0]).toEqual({ x: 0, y: 0 });
    expect(plan.offsets.at(-1)).toEqual({ x: 0, y: 0 });
    expect(plan.offsets.every((offset) => offset.y === 0)).toBe(true);
  });

  it('goes to both sides, never past the distance, and dies away', () => {
    const values = xs({ distance: 8 });
    expect(Math.max(...values)).toBeGreaterThan(4);
    expect(Math.min(...values)).toBeLessThan(-2);
    expect(Math.max(...values.map(Math.abs))).toBeLessThanOrEqual(8);
    const half = Math.floor(values.length / 2);
    const reach = (part: number[]) => Math.max(...part.map(Math.abs));
    expect(reach(values.slice(half))).toBeLessThan(reach(values.slice(0, half)));
  });

  it('goes there and back once per turn', () => {
    expect(crossings(xs({ turns: 1 }))).toBe(1);
    expect(crossings(xs({ turns: 2 }))).toBe(3);
    expect(crossings(xs({ turns: 3 }))).toBe(5);
    expect(shake.nudge({ turns: 2 }, random).duration).toBe(240);
  });

  it('keeps the options within bounds', () => {
    expect(Math.max(...xs({ distance: 400 }).map(Math.abs))).toBeLessThanOrEqual(16);
    expect(shake.nudge({ turns: 99 }, random).duration).toBe(600);
    expect(shake.nudge({ turns: 0 }, random).duration).toBe(120);
    expect(shake.nudge({ turns: Number.NaN, distance: Number.NaN }, random)).toEqual(
      shake.nudge({}, random),
    );
  });

  it('does not move at all for no distance', () => {
    expect(shake.nudge({ distance: 0 }, random)).toEqual({ offsets: [], duration: 0 });
    expect(shake.nudge({ distance: -5 }, random)).toEqual({ offsets: [], duration: 0 });
  });

  it('is the same shake every time', () => {
    expect(shake.nudge({}, fxRandom(1))).toEqual(shake.nudge({}, fxRandom(99)));
  });
});
