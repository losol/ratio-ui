// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Counter } from './Counter';

describe('Counter HTML attributes', () => {
  afterEach(cleanup);

  it('passes data-testid and id to the root', () => {
    const { container } = render(<Counter aria-label="Seats" data-testid="t" id="i" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute('data-testid')).toBe('t');
    expect(root.id).toBe('i');
  });

  it('still honours the deprecated testId', () => {
    const { container } = render(<Counter aria-label="Seats" testId="t" />);
    expect((container.firstElementChild as HTMLElement).getAttribute('data-testid')).toBe('t');
  });

  it('derives the part ids from the deprecated testId only', () => {
    const { container } = render(<Counter aria-label="Seats" testId="t" />);
    expect(container.querySelector('[data-testid="t-decrement"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="t-increment"]')).not.toBeNull();
  });
});
