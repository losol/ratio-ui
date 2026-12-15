// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ChatPrompt } from './ChatPrompt';

describe('ChatPrompt HTML attributes', () => {
  afterEach(cleanup);

  it('passes data-testid and id to the root', () => {
    const { container } = render(
      <ChatPrompt prompt={{ kind: 'confirm', title: 'Book room B?' }} data-testid="t" id="i" />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute('data-testid')).toBe('t');
    expect(root.id).toBe('i');
  });

  it('still honours the deprecated testId', () => {
    const { container } = render(
      <ChatPrompt prompt={{ kind: 'confirm', title: 'Book room B?' }} testId="t" />,
    );
    expect((container.firstElementChild as HTMLElement).getAttribute('data-testid')).toBe('t');
  });
});
