// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Sidebar } from './Sidebar';

const rootTag = (html: string) => html.slice(0, html.indexOf('>'));

describe('Sidebar HTML attributes', () => {
  it('passes data-testid and id to the root', () => {
    const root = rootTag(
      renderToStaticMarkup(
        <Sidebar aria-label="Console" data-testid="t" id="i">
          Content
        </Sidebar>,
      ),
    );
    expect(root).toContain('data-testid="t"');
    expect(root).toContain('id="i"');
  });

  it('still honours the deprecated testId', () => {
    expect(
      rootTag(
        renderToStaticMarkup(
          <Sidebar aria-label="Console" testId="t">
            Content
          </Sidebar>,
        ),
      ),
    ).toContain('data-testid="t"');
  });

  it('does not overwrite a data-testid when testId is not given', () => {
    const root = rootTag(
      renderToStaticMarkup(
        <Sidebar aria-label="Console" data-testid="t">
          Content
        </Sidebar>,
      ),
    );
    expect(root).toContain('data-testid="t"');
  });
});
