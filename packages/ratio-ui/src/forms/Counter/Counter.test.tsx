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

describe('Counter form submission', () => {
  afterEach(cleanup);

  it('submits its value under name', () => {
    const { container } = render(
      <form>
        <Counter name="guests" aria-label="Guests" defaultValue={2} />
      </form>,
    );
    const form = container.querySelector('form') as HTMLFormElement;
    expect(new FormData(form).getAll('guests')).toEqual(['2']);
  });

  it('follows a controlled value, and submits nothing without name or when disabled', () => {
    const { container, rerender } = render(
      <form>
        <Counter name="guests" aria-label="Guests" value={4} />
      </form>,
    );
    const form = container.querySelector('form') as HTMLFormElement;
    expect(new FormData(form).get('guests')).toBe('4');
    rerender(
      <form>
        <Counter name="guests" aria-label="Guests" value={4} isDisabled />
      </form>,
    );
    expect(new FormData(form).has('guests')).toBe(false);
    rerender(
      <form>
        <Counter aria-label="Guests" value={4} />
      </form>,
    );
    expect([...new FormData(form).keys()]).toEqual([]);
  });
});
