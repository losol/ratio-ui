// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { describe, expect, it } from 'vitest';

import * as core from './index';

// These tests run in node (see vitest.config.ts): the state of a server
// render, where importing `/core` and calling it must not throw.
describe('@eventuras/ratio-ui-music/core without a window', () => {
  it('runs where there is no window and no document', () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');
  });

  it('calls every function without throwing', () => {
    expect(() => {
      core.pressTime(null);
      core.pressTime({ timeStamp: 12 });
      core.isBlackKey(61);
      core.pianoRange(60, 84);
      core.pianoLayout(60, 84);
      core.whiteKeyCount(60, 84);
      core.centredScroll({ scrollWidth: 968, clientWidth: 280 }, 0.25, 0.5);
      core.scrollIntoBox({ scrollWidth: 968, clientWidth: 280, scrollLeft: 0 }, 0.25, 0.5);
      core.scopeTrigger(new Float32Array(2048), 1024);
    }).not.toThrow();
  });

  it('exports nothing but functions and constants', () => {
    for (const [name, value] of Object.entries(core)) {
      expect(['function', 'number'], name).toContain(typeof value);
    }
  });
});
