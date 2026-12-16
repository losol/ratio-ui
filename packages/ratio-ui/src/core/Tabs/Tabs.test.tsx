// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Tabs } from './index';

afterEach(cleanup);

const tabs = (props: Record<string, unknown> = {}, itemProps: Record<string, unknown> = {}) => (
  <Tabs {...props}>
    <Tabs.Item title="One" {...itemProps}>
      First
    </Tabs.Item>
    <Tabs.Item title="Two">Second</Tabs.Item>
  </Tabs>
);

describe('Tabs HTML attributes', () => {
  it('passes id and data-testid to the root', () => {
    const view = render(tabs({ id: 't1', 'data-testid': 'tabs' }));
    // React Aria renders a `<template>` first; the root is the `.react-aria-Tabs` div.
    const root = view.container.querySelector('.react-aria-Tabs') as HTMLElement;
    expect(root.id).toBe('t1');
    expect(root.getAttribute('data-testid')).toBe('tabs');
  });

  it('puts data-testid and the deprecated testId of an item on its tab button', () => {
    const modern = render(tabs({}, { 'data-testid': 'tab-one' }));
    expect(modern.getAllByRole('tab')[0]?.getAttribute('data-testid')).toBe('tab-one');
    cleanup();
    const legacy = render(tabs({}, { testId: 'old' }));
    expect(legacy.getAllByRole('tab')[0]?.getAttribute('data-testid')).toBe('old');
  });
});
