// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SmsField } from './SmsField';

afterEach(cleanup);

const type = (element: HTMLElement, value: string) =>
  fireEvent.change(element, { target: { value } });

describe('SmsField', () => {
  it('labels the textarea and describes it with the counter', () => {
    const view = render(<SmsField name="sms" label="Message" defaultValue="Hei" />);
    const field = view.getByRole('textbox', { name: 'Message' });
    expect(field.tagName).toBe('TEXTAREA');
    const count = document.getElementById(field.getAttribute('aria-describedby') ?? '');
    expect(count?.textContent).toBe('3 characters · 1 SMS');
  });

  it('counts as the user types', () => {
    const view = render(<SmsField name="sms" label="Message" />);
    const field = view.getByRole('textbox');
    expect(view.getByText('0 characters · 0 SMS')).toBeTruthy();
    type(field, 'a'.repeat(161));
    expect(view.getByText('161 characters · 2 SMS')).toBeTruthy();
  });

  it('announces the number of messages in a polite <output>', () => {
    const view = render(<SmsField name="sms" label="Message" defaultValue="Hei" />);
    const output = view.getByRole('status');
    expect(output.tagName).toBe('OUTPUT');
    expect(output.getAttribute('aria-live')).toBe('polite');
    expect(output.textContent).toBe('1 SMS');
  });

  it('warns past maxSegments without marking the field invalid', () => {
    const view = render(
      <SmsField name="sms" label="Message" maxSegments={1} defaultValue={'a'.repeat(161)} />,
    );
    expect(view.getByText('161 characters · 2 SMS · Longer than 1 SMS')).toBeTruthy();
    expect(view.getByRole('status').textContent).toBe('2 SMS. Longer than 1 SMS');
    expect(view.getByRole('textbox').getAttribute('aria-invalid')).toBeNull();
  });

  it('takes translated labels', () => {
    const view = render(
      <SmsField
        name="sms"
        label="Melding"
        maxSegments={1}
        defaultValue={'æ'.repeat(200)}
        labels={{
          count: ({ characters, segments }) => `${characters} tegn · ${segments} SMS`,
          overLimit: (_info, max) => `Over ${max} SMS`,
        }}
      />,
    );
    expect(view.getByText('200 tegn · 2 SMS · Over 1 SMS')).toBeTruthy();
  });

  it('counts an emoji as UCS-2', () => {
    const view = render(<SmsField name="sms" label="Message" defaultValue="Takk 🙂" />);
    expect(view.getByText('7 characters · 1 SMS')).toBeTruthy();
  });

  it('follows a controlled value and reports changes', () => {
    const onChange = vi.fn();
    const view = render(<SmsField name="sms" label="Message" value="ab" onChange={onChange} />);
    type(view.getByRole('textbox'), 'abc');
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(view.getByText('2 characters · 1 SMS')).toBeTruthy();
    view.rerender(<SmsField name="sms" label="Message" value="abc" onChange={onChange} />);
    expect(view.getByText('3 characters · 1 SMS')).toBeTruthy();
  });

  it('shows errorMessage and wires aria-invalid', () => {
    const view = render(
      <SmsField id="m" name="sms" label="Message" errorMessage="Write a message" />,
    );
    const field = view.getByRole('textbox');
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(field.getAttribute('aria-describedby')).toBe('m-count m-error');
    expect(view.getByRole('alert').textContent).toBe('Write a message');
  });

  it('submits the text under its name and recounts after a form reset', () => {
    const view = render(
      <form>
        <SmsField name="sms" label="Message" defaultValue="Hei" />
      </form>,
    );
    const field = view.getByRole('textbox') as HTMLTextAreaElement;
    type(field, 'Hei på deg');
    const form = field.form as HTMLFormElement;
    expect(new FormData(form).get('sms')).toBe('Hei på deg');
    act(() => form.reset());
    expect(view.getByText('3 characters · 1 SMS')).toBeTruthy();
  });

  it('passes ref, data-testid and required to the textarea', () => {
    const ref = createRef<HTMLTextAreaElement>();
    const view = render(
      <SmsField name="sms" label="Message" ref={ref} data-testid="sms" required />,
    );
    const field = view.getByTestId('sms');
    expect(ref.current).toBe(field);
    expect(field.hasAttribute('required')).toBe(true);
  });
});
