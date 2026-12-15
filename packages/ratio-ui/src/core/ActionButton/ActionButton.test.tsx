// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ActionButton } from './ActionButton';

afterEach(cleanup);

describe('ActionButton HTML attributes', () => {
  it('passes id and data-testid to the <button>', () => {
    const view = render(
      <ActionButton id="a1" data-testid="act" aria-label="Close">
        x
      </ActionButton>,
    );
    const button = view.getByRole('button');
    expect(button.id).toBe('a1');
    expect(button.getAttribute('data-testid')).toBe('act');
  });

  it('still honours the deprecated testId', () => {
    const view = render(<ActionButton testId="old" aria-label="Close" />);
    expect(view.getByRole('button').getAttribute('data-testid')).toBe('old');
  });
});
