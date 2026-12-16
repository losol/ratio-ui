// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { PhoneInput } from './PhoneInput';

describe('PhoneInput HTML attributes', () => {
  afterEach(cleanup);

  it('passes data-testid and id to the root', () => {
    const { container } = render(<PhoneInput label="Phone" data-testid="t" id="i" />);
    const root = container.querySelector('input[type="tel"]') as HTMLInputElement;
    expect(root.getAttribute('data-testid')).toBe('t');
    expect(root.id).toBe('i');
  });

  it('still honours the deprecated testId', () => {
    const { container } = render(<PhoneInput label="Phone" testId="t" />);
    expect(
      (container.querySelector('input[type="tel"]') as HTMLInputElement).getAttribute(
        'data-testid',
      ),
    ).toBe('t');
  });
});

describe('PhoneInput errors', () => {
  afterEach(cleanup);
  const tel = (c: HTMLElement) => c.querySelector('input[type="tel"]') as HTMLInputElement;

  it('shows errorMessage and wires aria-invalid and aria-describedby', () => {
    const { container, getByText } = render(<PhoneInput name="phone" errorMessage="Bad number" />);
    const message = getByText('Bad number');
    expect(tel(container).getAttribute('aria-invalid')).toBe('true');
    expect(tel(container).getAttribute('aria-describedby')).toBe(message.id);
  });

  it('isInvalid alone sets the invalid state', () => {
    const { container, queryByRole } = render(<PhoneInput name="phone" isInvalid />);
    expect(tel(container).getAttribute('aria-invalid')).toBe('true');
    expect(queryByRole('alert')).toBeNull();
  });

  it('still honours the deprecated errors map', () => {
    const { container, getByText } = render(
      <PhoneInput name="phone" errors={{ phone: { message: 'Old way' } }} />,
    );
    expect(getByText('Old way')).toBeTruthy();
    expect(tel(container).getAttribute('aria-invalid')).toBe('true');
  });

  it('prefers errorMessage over the errors map', () => {
    const { getByText, queryByText } = render(
      <PhoneInput name="phone" errorMessage="New" errors={{ phone: { message: 'Old' } }} />,
    );
    expect(getByText('New')).toBeTruthy();
    expect(queryByText('Old')).toBeNull();
  });
});
