// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Hero } from './index';

// The class list of the first element in the markup.
const classes = (html: string) => (html.match(/class="([^"]*)"/)?.[1] ?? '').split(' ');

describe('Hero surface', () => {
  it('lets a background of your own replace the dark fill and keep the scope', () => {
    const cls = classes(
      renderToStaticMarkup(
        <Hero surface="dark" className="bg-(--color-primary-900)">
          x
        </Hero>,
      ),
    );
    expect(cls).toEqual(expect.arrayContaining(['surface-dark', 'bg-(--color-primary-900)']));
    expect(cls).not.toContain('bg-primary-950');
  });

  it('keeps the deprecated dark as a scope with no fill', () => {
    const cls = classes(renderToStaticMarkup(<Hero dark>x</Hero>));
    expect(cls).toContain('surface-dark');
    expect(cls).not.toContain('bg-primary-950');
  });
});
