// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { TextField } from './TextField';

afterEach(cleanup);

describe('TextField HTML attributes', () => {
  it('passes id and data-testid to the <input>, where testId always went', () => {
    const view = render(<TextField name="a" id="t1" data-testid="text" />);
    const input = view.getByRole('textbox');
    expect(input.id).toBe('t1');
    expect(input.getAttribute('data-testid')).toBe('text');
  });

  it('still honours the deprecated testId', () => {
    const view = render(<TextField name="a" testId="old" />);
    expect(view.getByRole('textbox').getAttribute('data-testid')).toBe('old');
  });
});

describe('TextField errors', () => {
  it('shows errorMessage and wires aria-invalid and aria-describedby', () => {
    const view = render(<TextField name="email" errorMessage="Bad email" />);
    const input = view.getByRole('textbox');
    const message = view.getByText('Bad email');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(message.id);
    expect(message.id).toBe('email-error');
  });

  it('isInvalid alone sets the invalid state without a message', () => {
    const view = render(<TextField name="email" isInvalid />);
    const input = view.getByRole('textbox');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBeNull();
    expect(view.queryByRole('alert')).toBeNull();
  });

  it('is not invalid without errors', () => {
    const view = render(<TextField name="email" />);
    expect(view.getByRole('textbox').getAttribute('aria-invalid')).toBeNull();
  });

  it('still honours the deprecated errors map', () => {
    const view = render(<TextField name="email" errors={{ email: { message: 'Old way' } }} />);
    expect(view.getByText('Old way').id).toBe('email-error');
    expect(view.getByRole('textbox').getAttribute('aria-invalid')).toBe('true');
  });

  it('prefers errorMessage over the errors map', () => {
    const view = render(
      <TextField name="email" errorMessage="New" errors={{ email: { message: 'Old' } }} />,
    );
    expect(view.getByText('New')).toBeTruthy();
    expect(view.queryByText('Old')).toBeNull();
  });

  it('renders the message on the server', () => {
    const html = renderToStaticMarkup(<TextField name="email" errorMessage="Bad email" />);
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('aria-describedby="email-error"');
    expect(html).toContain('id="email-error"');
  });
});
