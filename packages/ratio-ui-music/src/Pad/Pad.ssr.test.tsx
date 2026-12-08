// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Pad } from './Pad';

// Runs in node (see vitest.config.ts): a server render, with no window or document.
describe('Pad on the server', () => {
  it('runs where there is no window or document', () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');
  });

  it('renders to a string', () => {
    const html = renderToString(
      <Pad
        aria-label="Pad 1: Ferry horn"
        corner="1"
        held
        selected
        dimmed
        shape="wide"
        focusable={false}
        testId="pad"
      >
        Ferry horn
      </Pad>,
    );
    expect(html).toContain('<button');
    expect(html).toContain('type="button"');
    expect(html).toContain('aria-label="Pad 1: Ferry horn"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('data-held="true"');
    expect(html).toContain('data-shape="wide"');
    expect(html).toContain('tabindex="-1"');
    expect(html).toContain('data-testid="pad"');
    expect(html).toContain('Ferry horn');
  });

  it('sets no aria-pressed on a pad that is never selected', () => {
    expect(renderToString(<Pad>Tap</Pad>)).not.toContain('aria-pressed');
  });
});
