/* @vitest-environment jsdom */

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MarkdownField } from './MarkdownField';

afterEach(cleanup);

const type = (element: HTMLElement, value: string) =>
  fireEvent.change(element, { target: { value } });
const openTab = (name: string) => {
  const tab = screen.getByRole('tab', { name });
  fireEvent.pointerDown(tab, { pointerType: 'mouse', button: 0 });
  fireEvent.mouseDown(tab);
  fireEvent.pointerUp(tab, { pointerType: 'mouse', button: 0 });
  fireEvent.mouseUp(tab);
  fireEvent.click(tab);
};

describe('MarkdownField', () => {
  it('labels the textarea and the group', () => {
    render(<MarkdownField name="body" label="Message" description="Markdown is supported." />);
    const field = screen.getByRole('textbox', { name: 'Message' });
    expect(field.tagName).toBe('TEXTAREA');
    expect(screen.getByRole('group', { name: 'Message' })).toBeTruthy();
    expect(document.getElementById(field.getAttribute('aria-describedby') ?? '')?.textContent).toBe(
      'Markdown is supported.',
    );
  });

  it('starts on the write tab, with translated tab names', () => {
    render(
      <MarkdownField
        name="body"
        label="Melding"
        labels={{ write: 'Skriv', preview: 'Forhåndsvis' }}
      />,
    );
    expect(screen.getByRole('tab', { name: 'Skriv' }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('tab', { name: 'Forhåndsvis' })).toBeTruthy();
  });

  it('previews what was written as markdown and keeps it on the way back', () => {
    render(<MarkdownField name="body" label="Message" />);
    type(screen.getByRole('textbox'), '**Hello** world');
    openTab('Preview');
    expect(screen.getByText('Hello').tagName).toBe('STRONG');
    openTab('Write');
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe('**Hello** world');
  });

  it('says so when there is nothing to preview', () => {
    render(
      <MarkdownField name="body" label="Message" labels={{ emptyPreview: 'Ingenting å vise.' }} />,
    );
    openTab('Preview');
    expect(screen.getByText('Ingenting å vise.')).toBeTruthy();
  });

  it('submits the text under its name from either tab', () => {
    const { container } = render(
      <form>
        <MarkdownField name="body" label="Message" defaultValue="Hi" />
      </form>,
    );
    const form = container.querySelector('form') as HTMLFormElement;
    type(screen.getByRole('textbox'), 'Hi there');
    expect(new FormData(form).get('body')).toBe('Hi there');
    openTab('Preview');
    expect(new FormData(form).getAll('body')).toEqual(['Hi there']);
  });

  it('goes back to defaultValue when the form resets', () => {
    const { container } = render(
      <form>
        <MarkdownField name="body" label="Message" defaultValue="Hi" />
      </form>,
    );
    type(screen.getByRole('textbox'), 'Changed');
    act(() => (container.querySelector('form') as HTMLFormElement).reset());
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe('Hi');
  });

  it('passes required, minLength, ref and data-testid to the textarea', () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(
      <MarkdownField
        name="body"
        label="Message"
        required
        minLength={10}
        ref={ref}
        data-testid="md"
      />,
    );
    const field = screen.getByTestId('md') as HTMLTextAreaElement;
    expect(ref.current).toBe(field);
    expect(field.required).toBe(true);
    expect(field.minLength).toBe(10);
  });

  it('shows errorMessage and wires aria-invalid', () => {
    render(<MarkdownField id="b" name="body" label="Message" errorMessage="Write a message" />);
    const field = screen.getByRole('textbox');
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(field.getAttribute('aria-describedby')).toBe('b-error');
    expect(screen.getByRole('alert').textContent).toBe('Write a message');
  });

  it('follows a controlled value and reports changes', () => {
    const onChange = vi.fn();
    const view = render(
      <MarkdownField name="body" label="Message" value="a" onChange={onChange} />,
    );
    type(screen.getByRole('textbox'), 'ab');
    expect(onChange).toHaveBeenCalledTimes(1);
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe('a');
    view.rerender(<MarkdownField name="body" label="Message" value="ab" onChange={onChange} />);
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe('ab');
  });
});
