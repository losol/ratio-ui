// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { PlayToggle } from './PlayToggle';

// Runs in node (see vitest.config.ts): a server render, with no window.
describe('PlayToggle on the server', () => {
  it('runs where there is no window or document', () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');
  });

  it('renders its words and icon to a string', () => {
    const html = renderToString(<PlayToggle playing={false} onPress={() => {}} />);
    expect(html).toContain('Play');
    expect(html).toContain('▶');
    expect(html).not.toContain('aria-pressed');
  });
});
