// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { BeatIndicator } from './BeatIndicator';

// Runs in node (see vitest.config.ts): a server render, with no window.
describe('BeatIndicator on the server', () => {
  it('runs where there is no window or document', () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');
  });

  it('renders the bar, the pulse and the spoken beat to a string', () => {
    const html = renderToString(
      <BeatIndicator beats={4} current={1} countIn={false} onBeat testId="beat" />,
    );
    expect(html.match(/class="ratio-beat__number"/g)).toHaveLength(4);
    expect(html).toContain('data-lit="true"');
    expect(html).toContain('data-pulse="accent"');
    expect(html).toContain('Beat 1');
  });

  it('renders stopped with nothing spoken', () => {
    const html = renderToString(<BeatIndicator beats={3} current={null} testId="beat" />);
    expect(html).not.toContain('data-lit');
    expect(html).not.toContain('data-beat=');
    expect(html).toContain('<span class="ratio-beat__sr"></span>');
  });
});
