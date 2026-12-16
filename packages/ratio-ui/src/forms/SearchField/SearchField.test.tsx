// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SearchField } from './SearchField';

afterEach(cleanup);

describe('SearchField HTML attributes', () => {
  it('passes data-* to the root and id to the <input>', () => {
    const view = render(<SearchField id="s1" data-testid="search" aria-label="Search" />);
    const root = view.getByTestId('search');
    expect(root.querySelector('input')?.id).toBe('s1');
  });

  it('still honours the deprecated testId', () => {
    const view = render(<SearchField testId="old" aria-label="Search" />);
    expect(view.getByTestId('old').querySelector('input')).not.toBeNull();
  });
});
