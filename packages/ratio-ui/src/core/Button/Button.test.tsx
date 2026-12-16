// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Button } from './index';

afterEach(cleanup);

describe('Button HTML attributes', () => {
  it('passes id and data-testid to the <button>', () => {
    const view = render(
      <Button id="b1" data-testid="btn">
        Save
      </Button>,
    );
    const button = view.getByRole('button');
    expect(button.id).toBe('b1');
    expect(button.getAttribute('data-testid')).toBe('btn');
  });

  it('still honours the deprecated testId', () => {
    const view = render(<Button testId="old">Save</Button>);
    expect(view.getByRole('button').getAttribute('data-testid')).toBe('old');
  });
});
