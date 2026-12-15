// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ValueTile } from './ValueTile';

// The first element of the server-rendered markup: the component's root.
function rootOf(node: ReactElement): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(node);
  return host.firstElementChild as HTMLElement;
}

describe('ValueTile HTML attributes', () => {
  it('passes id, data-testid and className to the root', () => {
    const root = rootOf(
      <ValueTile id="tile" data-testid="tile-root" className="extra" number={42} label="Events" />,
    );
    expect(root.id).toBe('tile');
    expect(root.getAttribute('data-testid')).toBe('tile-root');
    expect(root.classList.contains('extra')).toBe(true);
  });

  it('still honours the deprecated testId', () => {
    expect(rootOf(<ValueTile testId="old" number={1} />).getAttribute('data-testid')).toBe('old');
  });
});
