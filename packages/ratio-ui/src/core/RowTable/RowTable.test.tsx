// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { RowTable } from './RowTable';

// The first element of the server-rendered markup: the component's root.
function rootOf(node: ReactElement): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(node);
  return host.firstElementChild as HTMLElement;
}

describe('RowTable HTML attributes', () => {
  const columns = [{ key: 'name', header: 'Name', render: (row: { name: string }) => row.name }];
  const table = (props: Record<string, unknown>) => (
    <RowTable
      aria-label="People"
      columns={columns}
      rows={[{ name: 'Ada' }]}
      rowKey={(row) => row.name}
      {...props}
    />
  );

  it('passes id, data-testid and style to the root', () => {
    const root = rootOf(table({ id: 'r1', 'data-testid': 'rows', style: { margin: 4 } }));
    expect(root.id).toBe('r1');
    expect(root.getAttribute('data-testid')).toBe('rows');
    expect(root.style.margin).toBe('4px');
    expect(root.style.getPropertyValue('--row-table-cols-md')).not.toBe('');
  });

  it('keeps aria-label on the table inside, and honours the deprecated testId', () => {
    const root = rootOf(table({ testId: 'old' }));
    expect(root.getAttribute('data-testid')).toBe('old');
    expect(root.querySelector('[role="table"]')?.getAttribute('aria-label')).toBe('People');
  });
});
