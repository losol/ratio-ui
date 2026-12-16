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
