// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ToggleButtonGroup } from './ToggleButtonGroup';

afterEach(cleanup);

const options = [
  { value: 'grid', label: 'Grid' },
  { value: 'list', label: 'List' },
];

describe('ToggleButtonGroup HTML attributes', () => {
  it('passes id and data-testid to the root', () => {
    const view = render(
      <ToggleButtonGroup id="v1" data-testid="view" aria-label="View" options={options} />,
    );
    const root = view.container.firstElementChild as HTMLElement;
    expect(root.id).toBe('v1');
    expect(root.getAttribute('data-testid')).toBe('view');
  });

  it('still honours the deprecated testId', () => {
    const view = render(<ToggleButtonGroup testId="old" aria-label="View" options={options} />);
    expect(view.container.firstElementChild?.getAttribute('data-testid')).toBe('old');
  });
});
