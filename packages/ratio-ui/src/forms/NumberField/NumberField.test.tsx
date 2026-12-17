// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { NumberField } from './NumberField';

describe('NumberField HTML attributes', () => {
  afterEach(cleanup);

  it('passes data-testid and id to the root', () => {
    const { container } = render(<NumberField aria-label="Seats" data-testid="t" id="i" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute('data-testid')).toBe('t');
    // React Aria puts `id` on the input.
    expect((container.querySelector('input') as HTMLInputElement).id).toBe('i');
  });

  it('still honours the deprecated testId', () => {
    const { container } = render(<NumberField aria-label="Seats" testId="t" />);
    expect((container.firstElementChild as HTMLElement).getAttribute('data-testid')).toBe('t');
  });

  it('derives the part ids from the deprecated testId only', () => {
    const { container } = render(<NumberField aria-label="Seats" testId="t" />);
    expect(container.querySelector('[data-testid="t-decrement"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="t-input"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="t-increment"]')).not.toBeNull();
  });
});

describe('NumberField form submission', () => {
  afterEach(cleanup);

  it('submits the number as a string under name', () => {
    const { container } = render(
      <form>
        <NumberField name="seats" aria-label="Seats" defaultValue={3} />
      </form>,
    );
    const form = container.querySelector('form') as HTMLFormElement;
    expect(new FormData(form).getAll('seats')).toEqual(['3']);
  });

  it('submits a formatted value as the plain number', () => {
    const { container } = render(
      <form>
        <NumberField
          name="price"
          aria-label="Price"
          defaultValue={1234.5}
          formatOptions={{ style: 'currency', currency: 'NOK' }}
        />
      </form>,
    );
    const form = container.querySelector('form') as HTMLFormElement;
    expect(new FormData(form).get('price')).toBe('1234.5');
  });
});
