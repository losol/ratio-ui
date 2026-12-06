// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { describe, expect, it } from 'vitest';

import { centredScroll, scrollIntoBox } from './scroll';

// A keyboard of 22 white keys, 44 px each, in a box 280 px wide: 968 px of
// keys, of which a little over six show at once.
const KEYS = 22;
const KEY = 44;
const box = { scrollWidth: KEYS * KEY, clientWidth: 280 };
const furthest = box.scrollWidth - box.clientWidth; // 688

/** The share of the content that key `index` starts at. */
const share = (index: number) => index / KEYS;

describe('centredScroll', () => {
  it('centres a stretch in the box', () => {
    // Keys 8–11: 352 px to 528 px, centre 440 px.
    expect(centredScroll(box, share(8), share(12))).toBeCloseTo(440 - 140);
  });

  it('centres a single key', () => {
    // Key 10: 440 px to 484 px, centre 462 px.
    expect(centredScroll(box, share(10), share(11))).toBeCloseTo(462 - 140);
  });

  it('shows a stretch wider than the box from its start', () => {
    // Keys 4–13: 440 px of keys in a 280 px box.
    expect(centredScroll(box, share(4), share(14))).toBeCloseTo(4 * KEY);
  });

  it('never scrolls before the start', () => {
    expect(centredScroll(box, share(0), share(2))).toBe(0);
  });

  it('never scrolls past the end', () => {
    expect(centredScroll(box, share(20), share(22))).toBe(furthest);
    expect(centredScroll(box, share(17), share(22))).toBe(furthest);
  });

  it('stays at 0 when the content fits the box', () => {
    expect(centredScroll({ scrollWidth: 280, clientWidth: 280 }, 0.5, 0.75)).toBe(0);
    expect(centredScroll({ scrollWidth: 200, clientWidth: 280 }, 0.5, 0.75)).toBe(0);
  });
});

describe('scrollIntoBox', () => {
  it('stays put when the stretch already shows', () => {
    // 100 px to 380 px shows; key 4 is 176 px to 220 px.
    expect(scrollIntoBox({ ...box, scrollLeft: 100 }, share(4), share(5))).toBe(100);
  });

  it('brings a lit key to the right into view, moving no further than it must', () => {
    // Key 12 ends at 572 px: its right edge meets the right edge of the box.
    expect(scrollIntoBox({ ...box, scrollLeft: 100 }, share(12), share(13))).toBeCloseTo(572 - 280);
  });

  it('brings a lit key to the left into view, moving no further than it must', () => {
    // Key 3 starts at 132 px: its left edge meets the left edge of the box.
    expect(scrollIntoBox({ ...box, scrollLeft: 400 }, share(3), share(4))).toBeCloseTo(132);
  });

  it('brings a half-hidden key wholly into view', () => {
    // Key 8 is 352 px to 396 px; the box shows 100 px to 380 px.
    expect(scrollIntoBox({ ...box, scrollLeft: 100 }, share(8), share(9))).toBeCloseTo(396 - 280);
  });

  it('shows a stretch wider than the box from its start', () => {
    expect(scrollIntoBox({ ...box, scrollLeft: 0 }, share(4), share(14))).toBeCloseTo(4 * KEY);
    expect(scrollIntoBox({ ...box, scrollLeft: 600 }, share(4), share(14))).toBeCloseTo(4 * KEY);
  });

  it('never scrolls past either end', () => {
    expect(scrollIntoBox({ ...box, scrollLeft: 300 }, share(0), share(1))).toBe(0);
    expect(scrollIntoBox({ ...box, scrollLeft: 0 }, share(21), share(22))).toBe(furthest);
    expect(scrollIntoBox({ ...box, scrollLeft: 0 }, share(16), share(22))).toBe(furthest);
  });

  it('stays at 0 when the content fits the box', () => {
    expect(scrollIntoBox({ scrollWidth: 200, clientWidth: 280, scrollLeft: 0 }, 0.5, 1)).toBe(0);
  });
});
