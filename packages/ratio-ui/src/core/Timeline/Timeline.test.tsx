// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Timeline } from './Timeline';

// The first element of the server-rendered markup: the component's root.
function rootOf(node: ReactElement): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(node);
  return host.firstElementChild as HTMLElement;
}

describe('Timeline HTML attributes', () => {
  it('passes id and data-testid to the root of the list', () => {
    const root = rootOf(
      <Timeline id="t1" data-testid="timeline">
        <Timeline.Item title="Registered" />
      </Timeline>,
    );
    expect(root.tagName).toBe('OL');
    expect(root.id).toBe('t1');
    expect(root.getAttribute('data-testid')).toBe('timeline');
    expect(
      rootOf(
        <Timeline testId="old">
          <Timeline.Item title="Registered" />
        </Timeline>,
      ).getAttribute('data-testid'),
    ).toBe('old');
  });

  it('passes id and data-testid to the root of a group', () => {
    const root = rootOf(
      <Timeline.Group id="g1" data-testid="group" label="Today">
        <Timeline.Item title="Registered" />
      </Timeline.Group>,
    );
    expect(root.tagName).toBe('LI');
    expect(root.id).toBe('g1');
    expect(root.getAttribute('data-testid')).toBe('group');
    expect(
      rootOf(
        <Timeline.Group testId="old" label="Today">
          <Timeline.Item title="Registered" />
        </Timeline.Group>,
      ).getAttribute('data-testid'),
    ).toBe('old');
  });

  it('passes id and data-testid to the root of an item', () => {
    const root = rootOf(<Timeline.Item id="i1" data-testid="item" title="Registered" />);
    expect(root.tagName).toBe('LI');
    expect(root.id).toBe('i1');
    expect(root.getAttribute('data-testid')).toBe('item');
    expect(
      rootOf(<Timeline.Item testId="old" title="Registered" />).getAttribute('data-testid'),
    ).toBe('old');
  });
});
