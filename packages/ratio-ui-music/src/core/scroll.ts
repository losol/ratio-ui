// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

/** The measures of a scrolling box that the scroll maths reads. */
export interface ScrollBox {
  /** Width of the content, in px. */
  scrollWidth: number;
  /** Width of the box, in px. */
  clientWidth: number;
}

/** A {@link ScrollBox} and where it is scrolled to now. */
export interface ScrolledBox extends ScrollBox {
  scrollLeft: number;
}

/** Keep a `scrollLeft` between the two ends of the content. */
function clampScroll(box: ScrollBox, left: number): number {
  const furthest = Math.max(0, box.scrollWidth - box.clientWidth);
  return Math.min(Math.max(0, left), furthest);
}

/**
 * The `scrollLeft` that centres a stretch of the content in a box.
 *
 * `start` and `end` are shares of the content's width, 0–1: a keyboard of 22
 * white keys has its eighth key at `7 / 22` to `8 / 22`. A stretch wider than
 * the box is shown from its start. The result never scrolls past either end.
 *
 * @beta
 */
export function centredScroll(box: ScrollBox, start: number, end: number): number {
  const left = Math.min(start, end) * box.scrollWidth;
  const right = Math.max(start, end) * box.scrollWidth;
  if (right - left >= box.clientWidth) return clampScroll(box, left);
  return clampScroll(box, (left + right) / 2 - box.clientWidth / 2);
}

/**
 * The `scrollLeft` that brings a stretch of the content wholly into view,
 * moving no further than it must: the box's own `scrollLeft` when the stretch
 * already shows. `start` and `end` are shares of the content's width, 0–1. A
 * stretch wider than the box is shown from its start.
 *
 * @beta
 */
export function scrollIntoBox(box: ScrolledBox, start: number, end: number): number {
  const left = Math.min(start, end) * box.scrollWidth;
  const right = Math.max(start, end) * box.scrollWidth;
  if (right - left >= box.clientWidth || left < box.scrollLeft) return clampScroll(box, left);
  if (right > box.scrollLeft + box.clientWidth) return clampScroll(box, right - box.clientWidth);
  return box.scrollLeft;
}
