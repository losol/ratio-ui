// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { Checkbox } from './Checkbox';

afterEach(cleanup);

describe('Checkbox HTML attributes', () => {
  it('passes data-testid to the <input>, where testId always went', () => {
    const view = render(<Checkbox id="c1" data-testid="check" />);
    const input = view.getByRole('checkbox');
    expect(input.id).toBe('c1');
    expect(input.getAttribute('data-testid')).toBe('check');
  });

  it('still honours the deprecated testId', () => {
    const view = render(<Checkbox id="c1" testId="old" />);
    expect(view.getByRole('checkbox').getAttribute('data-testid')).toBe('old');
  });
});

describe('Checkbox errors', () => {
  it('shows errorMessage and wires aria-invalid and aria-describedby', () => {
    const view = render(<Checkbox id="terms" errorMessage="Required" />);
    const input = view.getByRole('checkbox');
    const message = view.getByText('Required');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(message.id);
  });

  it('keeps description and error both in aria-describedby', () => {
    const view = render(
      <Checkbox id="terms" errorMessage="Required">
        <Checkbox.Description>Hint</Checkbox.Description>
      </Checkbox>,
    );
    expect(view.getByRole('checkbox').getAttribute('aria-describedby')).toBe(
      'terms-description terms-error',
    );
  });

  it('isInvalid alone sets the invalid state', () => {
    const view = render(<Checkbox id="terms" isInvalid />);
    expect(view.getByRole('checkbox').getAttribute('aria-invalid')).toBe('true');
    expect(view.queryByRole('alert')).toBeNull();
  });

  it('is not invalid by default', () => {
    const view = render(<Checkbox id="terms" />);
    expect(view.getByRole('checkbox').getAttribute('aria-invalid')).toBeNull();
  });

  it('renders the message on the server', () => {
    const html = renderToStaticMarkup(<Checkbox id="terms" errorMessage="Required" />);
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('aria-describedby="terms-error"');
  });
});
