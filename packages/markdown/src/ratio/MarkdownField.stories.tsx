import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { MarkdownField } from './MarkdownField';

/**
 * `MarkdownField` writes markdown in a textarea and previews it with
 * `MarkdownContent`, in two tabs. The text submits under `name` from
 * either tab.
 */
const meta = {
  title: 'Markdown/MarkdownField',
  component: MarkdownField,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
} satisfies Meta<typeof MarkdownField>;

export default meta;
type Story = StoryObj<typeof meta>;

const NOTE = `## Welcome

Thanks for signing up. Bring **your laptop** and a charger.

- Doors open at 08:30
- We start at 09:00
`;

/** Write, then switch to the preview. */
export const Default: Story = {
  args: {
    name: 'body',
    label: 'Message',
    description: 'Markdown is supported.',
    defaultValue: NOTE,
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('tab', { name: 'Preview' }));
    expect(canvas.getByText('your laptop').tagName).toBe('STRONG');
    await userEvent.click(canvas.getByRole('tab', { name: 'Write' }));
    expect(canvas.getByRole('textbox', { name: 'Message' })).toHaveValue(NOTE);
  },
};

/** `labels` translate the tabs and the empty preview; here in Norwegian. */
export const Translated: Story = {
  args: {
    name: 'body',
    label: 'Melding',
    labels: { write: 'Skriv', preview: 'Forhåndsvis', emptyPreview: 'Ingenting å forhåndsvise.' },
  },
};

/** Native `required` and `minLength` run on the textarea; `errorMessage` shows the server's verdict. */
export const WithError: Story = {
  args: {
    name: 'body',
    label: 'Message',
    required: true,
    minLength: 20,
    defaultValue: 'Too short',
    errorMessage: 'Write at least 20 characters.',
  },
};

/** Controlled with `value` and `onChange`. */
export const Controlled: Story = {
  args: { name: 'body', label: 'Message' },
  render: (args) => {
    const [text, setText] = useState('*Hello*');
    return (
      <MarkdownField {...args} value={text} onChange={(event) => setText(event.target.value)} />
    );
  },
};
