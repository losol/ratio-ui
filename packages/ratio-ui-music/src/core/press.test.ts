// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { afterEach, describe, expect, it, vi } from 'vitest';

import { pressTime } from './press';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('pressTime', () => {
  it('returns the stamp of the event, not the time the handler ran', () => {
    vi.spyOn(performance, 'now').mockReturnValue(5000);
    expect(pressTime({ timeStamp: 4958.3 })).toBe(4958.3);
  });

  it('keeps a stamp up to 10 s from now, on either side', () => {
    vi.spyOn(performance, 'now').mockReturnValue(20_000);
    expect(pressTime({ timeStamp: 10_000 })).toBe(10_000);
    expect(pressTime({ timeStamp: 30_000 })).toBe(30_000);
  });

  it('returns now for a missing stamp', () => {
    vi.spyOn(performance, 'now').mockReturnValue(5000);
    expect(pressTime({})).toBe(5000);
    expect(pressTime(null)).toBe(5000);
    expect(pressTime(undefined)).toBe(5000);
  });

  it('returns now for a zero, negative or non-finite stamp', () => {
    vi.spyOn(performance, 'now').mockReturnValue(5000);
    expect(pressTime({ timeStamp: 0 })).toBe(5000);
    expect(pressTime({ timeStamp: -1 })).toBe(5000);
    expect(pressTime({ timeStamp: Number.NaN })).toBe(5000);
    expect(pressTime({ timeStamp: Number.POSITIVE_INFINITY })).toBe(5000);
  });

  it('returns now for a stamp in epoch ms, as old browsers set it', () => {
    vi.spyOn(performance, 'now').mockReturnValue(5000);
    expect(pressTime({ timeStamp: 1_796_000_000_000 })).toBe(5000);
  });

  it('returns now for a stamp more than 10 s away', () => {
    vi.spyOn(performance, 'now').mockReturnValue(20_000);
    expect(pressTime({ timeStamp: 9_999 })).toBe(20_000);
    expect(pressTime({ timeStamp: 30_001 })).toBe(20_000);
  });

  it('is on the clock of performance.now()', () => {
    const before = performance.now();
    const at = pressTime(null);
    expect(at).toBeGreaterThanOrEqual(before);
    expect(at).toBeLessThanOrEqual(performance.now());
  });

  it('does not throw where there is no performance clock', () => {
    vi.stubGlobal('performance', undefined);
    vi.spyOn(Date, 'now').mockReturnValue(1234);
    expect(pressTime({ timeStamp: 0 })).toBe(1234);
  });
});
