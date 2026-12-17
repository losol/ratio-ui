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

describe('SearchField form submission', () => {
  it('shows defaultValue and submits it under name', () => {
    const view = render(
      <form>
        <SearchField name="q" aria-label="Search" defaultValue="callis" />
      </form>,
    );
    const input = view.container.querySelector('input') as HTMLInputElement;
    expect(input.value).toBe('callis');
    const form = view.container.querySelector('form') as HTMLFormElement;
    expect(new FormData(form).get('q')).toBe('callis');
  });
});
