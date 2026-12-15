// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { EmptyState } from './EmptyState';

// The first element of the server-rendered markup: the component's root.
function rootOf(node: ReactElement): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(node);
  return host.firstElementChild as HTMLElement;
}

describe('EmptyState HTML attributes', () => {
  it('passes id and data-testid to the root', () => {
    const root = rootOf(<EmptyState id="e1" data-testid="empty" title="Nothing here" />);
    expect(root.id).toBe('e1');
    expect(root.getAttribute('data-testid')).toBe('empty');
  });

  it('still honours the deprecated testId', () => {
    expect(
      rootOf(<EmptyState testId="old" title="Nothing here" />).getAttribute('data-testid'),
    ).toBe('old');
  });
});
