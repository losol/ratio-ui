// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SaveStatus } from './SaveStatus';

// The first element of the server-rendered markup: the component's root.
function rootOf(node: ReactElement): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(node);
  return host.firstElementChild as HTMLElement;
}

describe('SaveStatus HTML attributes', () => {
  it('passes id and data-testid to the root', () => {
    const root = rootOf(<SaveStatus id="s1" data-testid="save" status="saved" />);
    expect(root.id).toBe('s1');
    expect(root.getAttribute('data-testid')).toBe('save');
  });

  it('still honours the deprecated testId', () => {
    expect(rootOf(<SaveStatus testId="old" status="idle" />).getAttribute('data-testid')).toBe(
      'old',
    );
  });
});
