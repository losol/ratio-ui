// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Link } from './Link';

afterEach(cleanup);

describe('Link HTML attributes', () => {
  it('passes id, data-testid and className to the anchor', () => {
    const view = render(
      <Link href="/a" id="l1" data-testid="link" className="extra">
        Go
      </Link>,
    );
    const a = view.getByRole('link');
    expect(a.id).toBe('l1');
    expect(a.getAttribute('data-testid')).toBe('link');
    expect(a.classList.contains('extra')).toBe(true);
  });

  it('still honours the deprecated testId, and lets it win over componentProps', () => {
    const view = render(
      <Link href="/a" testId="old" componentProps={{ 'data-testid': 'cp' }}>
        Go
      </Link>,
    );
    expect(view.getByRole('link').getAttribute('data-testid')).toBe('old');
  });
});
