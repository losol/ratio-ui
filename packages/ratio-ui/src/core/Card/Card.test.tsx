// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Card } from './Card';

// The first element of the server-rendered markup: the component's root.
function rootOf(node: ReactElement): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(node);
  return host.firstElementChild as HTMLElement;
}

describe('Card HTML attributes', () => {
  it('passes id and data-testid to the root', () => {
    const root = rootOf(
      <Card id="c1" data-testid="card">
        Body
      </Card>,
    );
    expect(root.id).toBe('c1');
    expect(root.getAttribute('data-testid')).toBe('card');
  });

  it('still honours the deprecated testId, and lets data-testid win', () => {
    expect(rootOf(<Card testId="old">Body</Card>).getAttribute('data-testid')).toBe('old');
    expect(
      rootOf(
        <Card testId="old" data-testid="new">
          Body
        </Card>,
      ).getAttribute('data-testid'),
    ).toBe('new');
  });
});
