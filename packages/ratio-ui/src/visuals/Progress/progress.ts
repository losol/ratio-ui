// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

const colorTokens: Record<string, string> = {
  primary: 'var(--color-primary-700)',
  success: 'var(--color-success-600)',
  warning: 'var(--color-warning-500)',
  error: 'var(--color-error-600)',
  info: 'var(--color-info-600)',
  neutral: 'var(--color-neutral-500)',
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
