// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CopyButton } from './CopyButton';

afterEach(cleanup);

describe('CopyButton HTML attributes', () => {
  it('passes id and data-testid to the button', () => {
    const view = render(<CopyButton id="c1" data-testid="copy" value="abc" />);
    const root = view.getByRole('button');
    expect(root.id).toBe('c1');
    expect(root.getAttribute('data-testid')).toBe('copy');
  });

  it('still honours the deprecated testId', () => {
    const view = render(<CopyButton testId="old" value="abc" />);
    expect(view.getByRole('button').getAttribute('data-testid')).toBe('old');
  });
});
