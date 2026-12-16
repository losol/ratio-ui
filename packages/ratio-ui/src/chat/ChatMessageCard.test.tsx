// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ChatMessageCard } from './ChatMessageCard';

describe('ChatMessageCard HTML attributes', () => {
  afterEach(cleanup);

  it('passes data-testid and id to the root', () => {
    const { container } = render(
      <ChatMessageCard
        message={{ id: 'm1', nick: 'ingrid', text: 'Hello' }}
        data-testid="t"
        id="i"
      />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute('data-testid')).toBe('t');
    expect(root.id).toBe('i');
  });

  it('still honours the deprecated testId', () => {
    const { container } = render(
      <ChatMessageCard message={{ id: 'm1', nick: 'ingrid', text: 'Hello' }} testId="t" />,
    );
    expect((container.firstElementChild as HTMLElement).getAttribute('data-testid')).toBe('t');
  });
});
