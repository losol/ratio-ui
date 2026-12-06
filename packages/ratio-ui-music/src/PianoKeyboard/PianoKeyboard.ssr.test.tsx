// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { PianoKeyboard } from './PianoKeyboard';

// Runs in node (see vitest.config.ts): a server render, with no window, no
// document and no ResizeObserver.
describe('PianoKeyboard on the server', () => {
  it('runs where there is no window, document or ResizeObserver', () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');
    expect(typeof ResizeObserver).toBe('undefined');
  });

  it('renders its keys to a string', () => {
    const html = renderToString(
      <PianoKeyboard
        aria-label="Piano"
        from={60}
        to={72}
        testId="keys"
        markMiddleC
        focusRange={{ from: 60, to: 64 }}
        reveal={70}
        down={[60]}
        lit={[{ midi: 64, tone: 'right' }]}
        keyLabel={(midi) => (midi === 60 ? 'C' : null)}
      />,
    );
    expect(html.match(/<button/g)).toHaveLength(13);
    expect(html).toContain('role="group"');
    expect(html).toContain('aria-label="C sharp 4"');
    expect(html).toContain('data-lit="right"');
    expect(html).toContain('data-down="moved"');
    expect(html).toContain('data-testid="keys-middle-c"');
    // Overflow is not known until the box is measured in a browser.
    expect(html).not.toContain('keys-scroll-hint');
  });
});
