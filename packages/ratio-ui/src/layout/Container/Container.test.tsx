// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Container } from './index';

// The class list of the first element in the markup.
const classes = (html: string) => (html.match(/class="([^"]*)"/)?.[1] ?? '').split(' ');

const Component = Container;

describe('Container surface', () => {
  it('gives surface="dark" a dark scope and a dark fill', () => {
    const cls = classes(renderToStaticMarkup(<Component surface="dark">x</Component>));
    expect(cls).toEqual(expect.arrayContaining(['surface-dark', 'bg-primary-950']));
  });

  it('lets a background of your own replace the fill and keep the scope', () => {
    const cls = classes(
      renderToStaticMarkup(
        <Component surface="dark" className="bg-slate-900">
          x
        </Component>,
      ),
    );
    expect(cls).toContain('surface-dark');
    expect(cls).toContain('bg-slate-900');
    expect(cls).not.toContain('bg-primary-950');
  });

  it('lets color replace the fill', () => {
    const cls = classes(
      renderToStaticMarkup(
        <Component surface="dark" color="neutral">
          x
        </Component>,
      ),
    );
    expect(cls).toContain('surface-dark');
    expect(cls).not.toContain('bg-primary-950');
  });

  it('keeps the deprecated dark as a scope with no fill', () => {
    const cls = classes(renderToStaticMarkup(<Component dark>x</Component>));
    expect(cls).toContain('surface-dark');
    expect(cls).not.toContain('bg-primary-950');
  });
});

const rootTag = (html: string) => html.slice(0, html.indexOf('>'));

describe('Container HTML attributes', () => {
  it('passes data-testid and id to the root', () => {
    const root = rootTag(
      renderToStaticMarkup(
        <Container data-testid="t" id="i">
          Content
        </Container>,
      ),
    );
    expect(root).toContain('data-testid="t"');
    expect(root).toContain('id="i"');
  });

  it('still honours the deprecated testId', () => {
    expect(rootTag(renderToStaticMarkup(<Container testId="t">Content</Container>))).toContain(
      'data-testid="t"',
    );
  });

  it('does not overwrite a data-testid when testId is not given', () => {
    const root = rootTag(renderToStaticMarkup(<Container data-testid="t">Content</Container>));
    expect(root).toContain('data-testid="t"');
  });
});
