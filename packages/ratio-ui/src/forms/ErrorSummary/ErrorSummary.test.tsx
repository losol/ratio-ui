// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, fireEvent, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { ErrorSummary } from './ErrorSummary';

afterEach(cleanup);

const Summary = (props: React.ComponentProps<typeof ErrorSummary>) => (
  <ErrorSummary {...props}>
    <ErrorSummary.Title>There are 2 problems</ErrorSummary.Title>
    <ErrorSummary.Item href="#email">Enter a valid email address</ErrorSummary.Item>
    <ErrorSummary.Item href="#topic">Choose a topic</ErrorSummary.Item>
  </ErrorSummary>
);

describe('ErrorSummary', () => {
  it('is an alert labelled by its title, with one link per error', () => {
    const view = render(<Summary />);
    const summary = view.getByRole('alert', { name: 'There are 2 problems' });
    expect(view.getByRole('heading', { level: 2 }).textContent).toBe('There are 2 problems');
    const links = view.getAllByRole('link');
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['#email', '#topic']);
    expect(summary.querySelectorAll('ul > li')).toHaveLength(2);
  });

  it('renders nothing without items, so it can stay in the form', () => {
    const view = render(
      <ErrorSummary>
        <ErrorSummary.Title>There is a problem</ErrorSummary.Title>
      </ErrorSummary>,
    );
    expect(view.container.innerHTML).toBe('');
  });

  it('takes focus when it appears', () => {
    const view = render(<Summary />);
    expect(document.activeElement).toBe(view.getByRole('alert'));
  });

  it('leaves focus alone with autoFocus={false}', () => {
    render(<Summary autoFocus={false} />);
    expect(document.activeElement).toBe(document.body);
  });

  it('focuses the linked field on click', () => {
    const view = render(
      <>
        <Summary />
        <label htmlFor="email">Email</label>
        <input id="email" />
      </>,
    );
    const link = view.getByRole('link', { name: 'Enter a valid email address' });
    const notPrevented = fireEvent.click(link);
    expect(notPrevented).toBe(false);
    expect(document.activeElement).toBe(view.getByLabelText('Email'));
  });

  it('focuses the first control of a linked group', () => {
    const view = render(
      <>
        <Summary />
        <fieldset id="topic">
          <legend>Topic</legend>
          <input type="radio" name="topic" value="a" aria-label="A" />
          <input type="radio" name="topic" value="b" aria-label="B" />
        </fieldset>
      </>,
    );
    fireEvent.click(view.getByRole('link', { name: 'Choose a topic' }));
    expect(document.activeElement).toBe(view.getByLabelText('A'));
  });

  it('leaves the link to the browser when its target is missing', () => {
    const view = render(<Summary />);
    const notPrevented = fireEvent.click(view.getByRole('link', { name: 'Choose a topic' }));
    expect(notPrevented).toBe(true);
  });

  it('renders an item without href as text', () => {
    const view = render(
      <ErrorSummary>
        <ErrorSummary.Title>There is a problem</ErrorSummary.Title>
        <ErrorSummary.Item>The server did not answer. Try again.</ErrorSummary.Item>
      </ErrorSummary>,
    );
    expect(view.queryByRole('link')).toBeNull();
    expect(view.getByRole('listitem').textContent).toBe('The server did not answer. Try again.');
  });

  it('passes id, data-* and className to the root', () => {
    const view = render(<Summary id="errors" data-testid="summary" className="mb-8" />);
    const summary = view.getByTestId('summary');
    expect(summary.id).toBe('errors');
    expect(summary.getAttribute('aria-labelledby')).toBe('errors-title');
    expect(summary.className).toContain('mb-8');
  });

  it('renders on the server, links and all', () => {
    const html = renderToStaticMarkup(<Summary id="errors" />);
    expect(html).toContain('role="alert"');
    expect(html).toContain('tabindex="-1"');
    expect(html).toContain('href="#email"');
  });
});
