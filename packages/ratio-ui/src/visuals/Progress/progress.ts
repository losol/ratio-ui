// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

// The tokens themes set, as `Meter`'s tones use them, so a named colour
// follows the theme and its light or dark scheme.
const colorTokens: Record<string, string> = {
  primary: 'var(--primary)',
  success: 'var(--color-success)',
  warning: 'var(--color-warning)',
  error: 'var(--color-error)',
  info: 'var(--color-info)',
  neutral: 'var(--text-subtle)',
};

export type ProgressColor = keyof typeof colorTokens | (string & {});

/** Resolves a semantic color name to a CSS value, or passes through raw values. */
export function resolveColor(color: ProgressColor): string {
  return colorTokens[color] ?? color;
}

/** `value / max`, clamped to 0–1; 0 when `max` is not positive. */
export function progressFraction(value: number, max: number): number {
  return max > 0 ? Math.min(Math.max(value / max, 0), 1) : 0;
}

export interface ProgressRingThreshold {
  /** Fraction of `max` (0–1) where this threshold starts: `0.8` is 80 %. */
  from: number;
  /**
   * The fill's colour from there on. Leave it out for a threshold that only
   * draws its `mark`.
   */
  color?: ProgressColor;
  /** Draw a tick across the ring where the threshold starts: a pass mark, a goal. */
  mark?: boolean;
}

/**
 * The colour for a fraction: that of the threshold with the highest `from`
 * at or below it, among those that set one, else the base colour.
 */
export function thresholdColor(
  fraction: number,
  color: ProgressColor,
  thresholds: ProgressRingThreshold[] = [],
): ProgressColor {
  let current = color;
  let best = -Infinity;
  for (const t of thresholds) {
    if (t.color !== undefined && t.from <= fraction && t.from >= best) {
      best = t.from;
      current = t.color;
    }
  }
  return current;
}
