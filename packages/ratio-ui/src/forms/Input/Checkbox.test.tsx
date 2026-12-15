// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Checkbox } from './Checkbox';

afterEach(cleanup);

describe('Checkbox HTML attributes', () => {
  it('passes data-testid to the <input>, where testId always went', () => {
    const view = render(<Checkbox id="c1" data-testid="check" />);
    const input = view.getByRole('checkbox');
    expect(input.id).toBe('c1');
    expect(input.getAttribute('data-testid')).toBe('check');
  });

  it('still honours the deprecated testId', () => {
    const view = render(<Checkbox id="c1" testId="old" />);
    expect(view.getByRole('checkbox').getAttribute('data-testid')).toBe('old');
  });
});
