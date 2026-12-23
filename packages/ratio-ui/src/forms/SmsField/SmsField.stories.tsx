// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';

import { SmsField } from './SmsField';

const meta = {
  title: 'Forms/SmsField',
  component: SmsField,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
} satisfies Meta<typeof SmsField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Uncontrolled. The counter follows as you type. */
export const Default: Story = {
  args: { name: 'sms', label: 'Message', description: 'Sent from the organizer’s number.' },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole('textbox', { name: 'Message' }), 'See you at 18:00!');
    expect(canvas.getByText('17 characters · 1 SMS')).toBeInTheDocument();
  },
};

/** Past `maxSegments` the counter turns into a warning; the field still accepts the text. */
export const OverLimit: Story = {
  args: {
    name: 'sms',
    label: 'Message',
    maxSegments: 1,
    defaultValue:
      'Reminder: the course starts tomorrow at 09:00 in the main hall. Bring your laptop and charger. ' +
      'Lunch is served at 12:00. Reply STOP to stop these messages.',
  },
};

/** An emoji or a letter outside the GSM set switches to UCS-2: 70 per message, 67 when split. */
export const Unicode: Story = {
  args: { name: 'sms', label: 'Message', defaultValue: 'Takk for i dag 🙂' },
};

/** `labels` translate the counter; here in Norwegian. */
export const Translated: Story = {
  args: {
    name: 'sms',
    label: 'Melding',
    maxSegments: 2,
    defaultValue: 'Hei! Husk kurset i morgen kl. 09.00.',
    labels: {
      count: ({ characters, segments }) => `${characters} tegn · ${segments} SMS`,
      overLimit: (_info, max) => `Lengre enn ${max} SMS`,
    },
  },
};

export const WithError: Story = {
  args: { name: 'sms', label: 'Message', required: true, errorMessage: 'Write a message.' },
};

/** Controlled with `value` and `onChange`. */
export const Controlled: Story = {
  args: { name: 'sms', label: 'Message' },
  render: (args) => {
    const [text, setText] = useState('Hello');
    return <SmsField {...args} value={text} onChange={(event) => setText(event.target.value)} />;
  },
};
