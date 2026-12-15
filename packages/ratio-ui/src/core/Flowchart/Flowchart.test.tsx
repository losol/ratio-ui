// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Flowchart } from './Flowchart';

// The first element of the server-rendered markup: the component's root.
function rootOf(node: ReactElement): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(node);
  return host.firstElementChild as HTMLElement;
}

describe('Flowchart HTML attributes', () => {
  const chart = (props: Record<string, unknown>) => (
    <Flowchart aria-label="Signed?" {...props}>
      <Flowchart.Node id="q">Signed?</Flowchart.Node>
    </Flowchart>
  );

  it('passes id, data-testid and style to the root', () => {
    const root = rootOf(chart({ id: 'f1', 'data-testid': 'chart', style: { margin: 4 } }));
    expect(root.id).toBe('f1');
    expect(root.getAttribute('data-testid')).toBe('chart');
    expect(root.style.margin).toBe('4px');
    expect(root.style.getPropertyValue('--flowchart-columns')).toBe('2');
  });

  it('still honours the deprecated testId', () => {
    expect(rootOf(chart({ testId: 'old' })).getAttribute('data-testid')).toBe('old');
  });
});
