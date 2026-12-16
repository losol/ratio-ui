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
