// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SkipLink } from './SkipLink';

afterEach(cleanup);

describe('SkipLink HTML attributes', () => {
  it('passes id and data-testid to the anchor', () => {
    const view = render(<SkipLink id="s1" data-testid="skip" />);
    const a = view.getByRole('link');
    expect(a.id).toBe('s1');
    expect(a.getAttribute('data-testid')).toBe('skip');
  });

  it('still honours the deprecated testId', () => {
    const view = render(<SkipLink testId="old" />);
    expect(view.getByRole('link').getAttribute('data-testid')).toBe('old');
  });
});
