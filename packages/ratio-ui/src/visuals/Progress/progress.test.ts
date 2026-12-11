// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { describe, expect, it } from 'vitest';
import { thresholdColor } from './progress';

describe('thresholdColor', () => {
  const thresholds = [
    { from: 0.5, color: 'warning' },
    { from: 0.8, color: 'success' },
  ];

  it('keeps the base colour below every threshold', () => {
    expect(thresholdColor(0.2, 'error', thresholds)).toBe('error');
    expect(thresholdColor(0.2, 'error')).toBe('error');
  });

  it('takes the colour of the highest threshold reached', () => {
    expect(thresholdColor(0.5, 'error', thresholds)).toBe('warning');
    expect(thresholdColor(0.79, 'error', thresholds)).toBe('warning');
    expect(thresholdColor(0.8, 'error', thresholds)).toBe('success');
    expect(thresholdColor(1.4, 'error', thresholds)).toBe('success');
  });

  it('does not depend on the order of the thresholds', () => {
    expect(thresholdColor(0.9, 'error', [...thresholds].reverse())).toBe('success');
  });

  it('skips a threshold that only draws a mark', () => {
    const withMark = [...thresholds, { from: 0.9, mark: true }];
    expect(thresholdColor(0.95, 'error', withMark)).toBe('success');
  });
});
