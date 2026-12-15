// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Lead } from './Lead';

// The first element of the server-rendered markup: the component's root.
function rootOf(node: ReactElement): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(node);
  return host.firstElementChild as HTMLElement;
}

describe('Lead HTML attributes', () => {
  it('passes id, data-testid and className to the root', () => {
    const root = rootOf(
      <Lead id="l1" data-testid="lead" className="extra">
        Intro
      </Lead>,
    );
    expect(root.id).toBe('l1');
    expect(root.getAttribute('data-testid')).toBe('lead');
    expect(root.classList.contains('extra')).toBe(true);
    expect(root.classList.contains('text-lg')).toBe(true);
  });

  it('still honours the deprecated testId', () => {
    expect(rootOf(<Lead testId="old">Intro</Lead>).getAttribute('data-testid')).toBe('old');
  });
});
