// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AsideLayout } from './AsideLayout';

const rootTag = (html: string) => html.slice(0, html.indexOf('>'));

describe('AsideLayout HTML attributes', () => {
  it('passes data-testid and id to the root', () => {
    const root = rootTag(
      renderToStaticMarkup(
        <AsideLayout data-testid="t" id="i">
          Content
        </AsideLayout>,
      ),
    );
    expect(root).toContain('data-testid="t"');
    expect(root).toContain('id="i"');
  });

  it('still honours the deprecated testId', () => {
    expect(rootTag(renderToStaticMarkup(<AsideLayout testId="t">Content</AsideLayout>))).toContain(
      'data-testid="t"',
    );
  });

  it('does not overwrite a data-testid when testId is not given', () => {
    const root = rootTag(renderToStaticMarkup(<AsideLayout data-testid="t">Content</AsideLayout>));
    expect(root).toContain('data-testid="t"');
  });
});
