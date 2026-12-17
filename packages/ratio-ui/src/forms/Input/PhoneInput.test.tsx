// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, fireEvent, render } from '@testing-library/react';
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

describe('PhoneInput form submission', () => {
  afterEach(cleanup);

  const submitted = (form: HTMLFormElement, name: string) =>
    new FormData(form).getAll(name).map(String);

  it('submits the full international number from defaultValue, not the national part', () => {
    const { container } = render(
      <form>
        <PhoneInput name="phone" defaultValue="+4712345678" />
      </form>,
    );
    const visible = container.querySelector('input[type="tel"]') as HTMLInputElement;
    expect(visible.value).toBe('12345678');
    expect(visible.hasAttribute('name')).toBe(false);
    expect(visible.id).toBe('phone');
    expect(submitted(container.querySelector('form') as HTMLFormElement, 'phone')).toEqual([
      '+4712345678',
    ]);
  });

  it('follows the typed number and the chosen country code', () => {
    const { container } = render(
      <form>
        <PhoneInput name="phone" defaultCode="+46" />
      </form>,
    );
    const form = container.querySelector('form') as HTMLFormElement;
    expect(submitted(form, 'phone')).toEqual(['']);
    fireEvent.change(container.querySelector('input[type="tel"]') as HTMLInputElement, {
      target: { value: '70123456' },
    });
    expect(submitted(form, 'phone')).toEqual(['+4670123456']);
  });

  it('submits nothing when disabled', () => {
    const { container } = render(
      <form>
        <PhoneInput name="phone" defaultValue="+4712345678" disabled />
      </form>,
    );
    expect(submitted(container.querySelector('form') as HTMLFormElement, 'phone')).toEqual([]);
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
