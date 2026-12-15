// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ProductCard } from './ProductCard';

// The first element of the server-rendered markup: the component's root.
function rootOf(node: ReactElement): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(node);
  return host.firstElementChild as HTMLElement;
}

describe('ProductCard HTML attributes', () => {
  it('passes id, data-testid and className to the card', () => {
    const root = rootOf(
      <ProductCard id="p1" data-testid="product" className="extra" title="Tea" href="/tea" />,
    );
    expect(root.id).toBe('p1');
    expect(root.getAttribute('data-testid')).toBe('product');
    expect(root.classList.contains('extra')).toBe(true);
    expect(root.classList.contains('flex-col')).toBe(true);
  });

  it('still honours the deprecated testId', () => {
    const root = rootOf(<ProductCard testId="old" title="Tea" href="/tea" />);
    expect(root.getAttribute('data-testid')).toBe('old');
  });
});
