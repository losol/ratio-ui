// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DescriptionList } from './DescriptionList';

// The first element of the server-rendered markup: the component's root.
function rootOf(node: ReactElement): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(node);
  return host.firstElementChild as HTMLElement;
}

describe('DescriptionList HTML attributes', () => {
  it('passes id and data-testid to the root', () => {
    const root = rootOf(
      <DescriptionList id="dl" data-testid="list">
        <DescriptionList.Description term="Name">Ada</DescriptionList.Description>
      </DescriptionList>,
    );
    expect(root.tagName).toBe('DL');
    expect(root.id).toBe('dl');
    expect(root.getAttribute('data-testid')).toBe('list');
  });

  it('still honours the deprecated testId', () => {
    const root = rootOf(
      <DescriptionList testId="old">
        <DescriptionList.Description term="Name">Ada</DescriptionList.Description>
      </DescriptionList>,
    );
    expect(root.getAttribute('data-testid')).toBe('old');
  });

  it('passes id and data-testid to the root of Definition', () => {
    const root = rootOf(
      <DescriptionList.Definition id="d1" data-testid="def">
        Ada
      </DescriptionList.Definition>,
    );
    expect(root.tagName).toBe('DD');
    expect(root.id).toBe('d1');
    expect(root.getAttribute('data-testid')).toBe('def');
    expect(
      rootOf(
        <DescriptionList.Definition testId="old">Ada</DescriptionList.Definition>,
      ).getAttribute('data-testid'),
    ).toBe('old');
  });

  it('puts the attributes of Description on its wrapper, and testId on the dd', () => {
    const root = rootOf(
      <DescriptionList.Description id="row" data-testid="row-root" testId="old" term="Name">
        Ada
      </DescriptionList.Description>,
    );
    expect(root.tagName).toBe('DIV');
    expect(root.id).toBe('row');
    expect(root.getAttribute('data-testid')).toBe('row-root');
    expect(root.querySelector('dd')?.getAttribute('data-testid')).toBe('old');
  });
});
