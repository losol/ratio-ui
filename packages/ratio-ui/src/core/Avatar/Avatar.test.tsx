// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Avatar } from './Avatar';

afterEach(cleanup);

describe('Avatar HTML attributes', () => {
  it('passes id and data-testid to the root', () => {
    const view = render(<Avatar id="a1" data-testid="avatar" name="Ada Lovelace" />);
    const root = view.container.firstElementChild as HTMLElement;
    expect(root.id).toBe('a1');
    expect(root.getAttribute('data-testid')).toBe('avatar');
    expect(root.getAttribute('role')).toBe('img');
  });

  it('still honours the deprecated testId', () => {
    const view = render(<Avatar testId="old" name="Ada Lovelace" />);
    expect(view.container.firstElementChild?.getAttribute('data-testid')).toBe('old');
  });
});
