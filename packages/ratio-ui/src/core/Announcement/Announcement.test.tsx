// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Announcement } from './Announcement';

// The first element of the server-rendered markup: the component's root.
function rootOf(node: ReactElement): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(node);
  return host.firstElementChild as HTMLElement;
}

describe('Announcement HTML attributes', () => {
  it('passes id and data-testid to the root', () => {
    const root = rootOf(
      <Announcement id="a1" data-testid="band">
        <Announcement.Body>Maintenance tonight</Announcement.Body>
      </Announcement>,
    );
    expect(root.id).toBe('a1');
    expect(root.getAttribute('data-testid')).toBe('band');
  });

  it('still honours the deprecated testId', () => {
    const root = rootOf(
      <Announcement testId="old">
        <Announcement.Body>Maintenance tonight</Announcement.Body>
      </Announcement>,
    );
    expect(root.getAttribute('data-testid')).toBe('old');
  });
});
