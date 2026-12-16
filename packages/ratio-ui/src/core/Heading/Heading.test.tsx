// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Heading } from './Heading';

// The first element of the server-rendered markup: the component's root.
function rootOf(node: ReactElement): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(node);
  return host.firstElementChild as HTMLElement;
}

describe('Heading HTML attributes', () => {
  it('passes id and data-testid to the root', () => {
    const root = rootOf(
      <Heading id="h1" data-testid="heading">
        Title
      </Heading>,
    );
    expect(root.id).toBe('h1');
    expect(root.getAttribute('data-testid')).toBe('heading');
  });

  it('still honours the deprecated testId', () => {
    expect(rootOf(<Heading testId="old">Title</Heading>).getAttribute('data-testid')).toBe('old');
  });
});
