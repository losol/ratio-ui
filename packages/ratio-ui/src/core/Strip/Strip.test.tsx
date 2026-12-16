// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Strip } from './Strip';

// The first element of the server-rendered markup: the component's root.
function rootOf(node: ReactElement): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(node);
  return host.firstElementChild as HTMLElement;
}

describe('Strip HTML attributes', () => {
  it('passes id, data-testid and aria-label to the root', () => {
    const root = rootOf(
      <Strip id="s1" data-testid="strip" aria-label="Event">
        <Strip.Body>Body</Strip.Body>
      </Strip>,
    );
    expect(root.id).toBe('s1');
    expect(root.getAttribute('data-testid')).toBe('strip');
    expect(root.getAttribute('aria-label')).toBe('Event');
  });

  it('keeps the border props off the DOM and honours the deprecated testId', () => {
    const root = rootOf(
      <Strip testId="old" border="strong" borderColor="strong" radius="sm" href="/event">
        <Strip.Body>Body</Strip.Body>
      </Strip>,
    );
    expect(root.tagName).toBe('A');
    expect(root.getAttribute('data-testid')).toBe('old');
    expect(root.hasAttribute('border')).toBe(false);
    expect(root.hasAttribute('radius')).toBe(false);
  });
});
