// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { Patchbay } from './index';

describe('Patchbay HTML attributes', () => {
  // jsdom has no ResizeObserver, which the board uses to place its cables.
  beforeAll(() => {
    globalThis.ResizeObserver ??= class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  });
  afterEach(cleanup);

  it('passes data-testid and id to the root', () => {
    const { container } = render(<Patchbay aria-label="Rack" data-testid="t" id="i" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute('data-testid')).toBe('t');
    expect(root.id).toBe('i');
  });

  it('still honours the deprecated testId', () => {
    const { container } = render(<Patchbay aria-label="Rack" testId="t" />);
    expect((container.firstElementChild as HTMLElement).getAttribute('data-testid')).toBe('t');
  });
});
