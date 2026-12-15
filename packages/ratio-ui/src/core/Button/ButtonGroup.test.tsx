// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ButtonGroup } from './ButtonGroup';

// The first element of the server-rendered markup: the component's root.
function rootOf(node: ReactElement): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(node);
  return host.firstElementChild as HTMLElement;
}

describe('ButtonGroup HTML attributes', () => {
  it('passes id and data-testid to the root', () => {
    const root = rootOf(
      <ButtonGroup id="g1" data-testid="group">
        <span />
      </ButtonGroup>,
    );
    expect(root.id).toBe('g1');
    expect(root.getAttribute('data-testid')).toBe('group');
  });

  it('still honours the deprecated testId', () => {
    const root = rootOf(
      <ButtonGroup testId="old">
        <span />
      </ButtonGroup>,
    );
    expect(root.getAttribute('data-testid')).toBe('old');
  });
});
