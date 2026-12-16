// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Select } from './Select';

describe('Select HTML attributes', () => {
  afterEach(cleanup);

  it('passes data-testid and id to the root', () => {
    const { container } = render(
      <Select aria-label="Branch" options={[{ value: 'a', label: 'A' }]} data-testid="t" id="i" />,
    );
    // React Aria puts `id` on the trigger, and the rest on the wrapper around it.
    const trigger = container.querySelector('button') as HTMLElement;
    expect((trigger.parentElement as HTMLElement).getAttribute('data-testid')).toBe('t');
    expect(trigger.id).toBe('i');
  });

  it('still honours the deprecated testId', () => {
    const { container } = render(
      <Select aria-label="Branch" options={[{ value: 'a', label: 'A' }]} testId="t" />,
    );
    expect((container.querySelector('button') as HTMLElement).getAttribute('data-testid')).toBe(
      't',
    );
  });

  it('keeps the deprecated testId on the trigger, not the wrapper', () => {
    const { container } = render(
      <Select aria-label="Branch" options={[{ value: 'a', label: 'A' }]} testId="t" />,
    );
    const trigger = container.querySelector('button') as HTMLElement;
    expect(trigger.getAttribute('data-testid')).toBe('t');
    expect((trigger.parentElement as HTMLElement).hasAttribute('data-testid')).toBe(false);
  });
});

describe('Select errors', () => {
  afterEach(cleanup);
  const options = [{ value: 'a', label: 'A' }];

  it('shows errorMessage without isInvalid and describes the trigger with it', () => {
    const { container, getByText } = render(
      <Select aria-label="Branch" options={options} errorMessage="Pick one" />,
    );
    const trigger = container.querySelector('button') as HTMLElement;
    const message = getByText('Pick one');
    expect(trigger.getAttribute('aria-describedby')?.split(' ')).toContain(message.id);
    expect(container.querySelector('[data-invalid]')).not.toBeNull();
  });

  it('isInvalid alone marks the field invalid and shows no message', () => {
    const { container } = render(<Select aria-label="Branch" options={options} isInvalid />);
    expect(container.querySelector('[data-invalid]')).not.toBeNull();
    expect(container.querySelector('[slot="errorMessage"]')).toBeNull();
  });
});
