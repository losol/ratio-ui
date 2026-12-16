// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { TextField } from './TextField';

afterEach(cleanup);

describe('TextField HTML attributes', () => {
  it('passes id and data-testid to the <input>, where testId always went', () => {
    const view = render(<TextField name="a" id="t1" data-testid="text" />);
    const input = view.getByRole('textbox');
    expect(input.id).toBe('t1');
    expect(input.getAttribute('data-testid')).toBe('text');
  });

  it('still honours the deprecated testId', () => {
    const view = render(<TextField name="a" testId="old" />);
    expect(view.getByRole('textbox').getAttribute('data-testid')).toBe('old');
  });
});
