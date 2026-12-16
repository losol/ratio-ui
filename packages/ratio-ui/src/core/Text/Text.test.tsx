// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Text } from './Text';

// The first element of the server-rendered markup: the component's root.
function rootOf(node: ReactElement): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(node);
  return host.firstElementChild as HTMLElement;
}

describe('Text HTML attributes', () => {
  it('passes id and data-testid to the root', () => {
    const root = rootOf(
      <Text id="t1" data-testid="text">
        Hello
      </Text>,
    );
    expect(root.id).toBe('t1');
    expect(root.getAttribute('data-testid')).toBe('text');
  });

  it('still honours the deprecated testId', () => {
    expect(rootOf(<Text testId="old">Hello</Text>).getAttribute('data-testid')).toBe('old');
  });
});
