// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Story, StoryBody, StoryFooter, StoryHeader } from './index';

const rootTag = (html: string) => html.slice(0, html.indexOf('>'));

describe('Story HTML attributes', () => {
  it('passes data-testid and id to the root', () => {
    const root = rootTag(
      renderToStaticMarkup(
        <Story data-testid="t" id="i">
          Content
        </Story>,
      ),
    );
    expect(root).toContain('data-testid="t"');
    expect(root).toContain('id="i"');
  });

  it('still honours the deprecated testId', () => {
    expect(rootTag(renderToStaticMarkup(<Story testId="t">Content</Story>))).toContain(
      'data-testid="t"',
    );
  });

  it('does not overwrite a data-testid when testId is not given', () => {
    const root = rootTag(renderToStaticMarkup(<Story data-testid="t">Content</Story>));
    expect(root).toContain('data-testid="t"');
  });

  it.each([
    ['StoryHeader', <StoryHeader key="h" data-testid="t" id="i" />],
    ['StoryBody', <StoryBody key="b" data-testid="t" id="i" />],
    ['StoryFooter', <StoryFooter key="f" data-testid="t" id="i" />],
  ])('%s passes data-testid and id to the root', (_name, element) => {
    const root = rootTag(renderToStaticMarkup(element));
    expect(root).toContain('data-testid="t"');
    expect(root).toContain('id="i"');
  });

  it.each([
    ['StoryHeader', <StoryHeader key="h" testId="t" />],
    ['StoryBody', <StoryBody key="b" testId="t" />],
    ['StoryFooter', <StoryFooter key="f" testId="t" />],
  ])('%s still honours the deprecated testId', (_name, element) => {
    expect(rootTag(renderToStaticMarkup(element))).toContain('data-testid="t"');
  });
});
