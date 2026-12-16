// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Meter } from './Meter';

const rootTag = (html: string) => html.slice(0, html.indexOf('>'));

describe('Meter HTML attributes', () => {
  it('passes data-testid and id to the root', () => {
    const root = rootTag(
      renderToStaticMarkup(<Meter value={3} max={5} aria-label="Seats" data-testid="t" id="i" />),
    );
    expect(root).toContain('data-testid="t"');
    expect(root).toContain('id="i"');
  });

  it('still honours the deprecated testId', () => {
    expect(
      rootTag(renderToStaticMarkup(<Meter value={3} max={5} aria-label="Seats" testId="t" />)),
    ).toContain('data-testid="t"');
  });

  it('does not overwrite a data-testid when testId is not given', () => {
    const root = rootTag(
      renderToStaticMarkup(<Meter value={3} max={5} aria-label="Seats" data-testid="t" />),
    );
    expect(root).toContain('data-testid="t"');
  });
});
