// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SplitButton } from './SplitButton';

afterEach(cleanup);

const actions = [{ id: 'draft', label: 'Save draft', onClick: () => {} }];

describe('SplitButton HTML attributes', () => {
  it('passes id, data-testid and className to the root', () => {
    const view = render(
      <SplitButton
        id="s1"
        data-testid="split"
        className="extra"
        onClick={() => {}}
        actions={actions}
      >
        Save
      </SplitButton>,
    );
    const root = view.container.firstElementChild as HTMLElement;
    expect(root.id).toBe('s1');
    expect(root.getAttribute('data-testid')).toBe('split');
    expect(root.classList.contains('extra')).toBe(true);
    expect(root.classList.contains('inline-flex')).toBe(true);
  });

  it('still honours the deprecated testId', () => {
    const view = render(
      <SplitButton testId="old" onClick={() => {}} actions={actions}>
        Save
      </SplitButton>,
    );
    expect(view.container.firstElementChild?.getAttribute('data-testid')).toBe('old');
  });
});
