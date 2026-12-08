// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { Scope } from './Scope';

// Runs in node (see vitest.config.ts): a server render, with no window, no
// document, no ResizeObserver, no IntersectionObserver and no
// requestAnimationFrame.
describe('Scope on the server', () => {
  it('runs where there is no browser', () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');
    expect(typeof ResizeObserver).toBe('undefined');
    expect(typeof IntersectionObserver).toBe('undefined');
    expect(typeof requestAnimationFrame).toBe('undefined');
  });

  it('renders an image-like canvas to a string without reading anything', () => {
    const read = vi.fn(() => true);
    const html = renderToString(
      <Scope read={read} aria-label="Output" className="h-24" testId="scope" />,
    );
    expect(html).toContain('<canvas');
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Output"');
    expect(html).toContain('data-testid="scope"');
    expect(html).toContain('class="ratio-scope h-24"');
    expect(html).not.toContain('tabindex');
    expect(read).not.toHaveBeenCalled();
  });
});
