// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Callout } from './Callout';
import { Calendar } from '../../icons';
import { Text } from '../Text';

const meta: Meta<typeof Callout> = {
  title: 'Core/Callout',
  component: Callout,
  tags: ['autodocs'],
  argTypes: {
    type: { control: 'select', options: ['note', 'tip', 'important', 'warning', 'caution'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    icon: { control: false },
  },
  args: {
    type: 'note',
    children: 'The median is the middle value when the values are sorted.',
  },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Callout>;

/** A note: titled by its type, and not a live region. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Note')).toBeVisible();
    await expect(canvas.getByText(/median is the middle value/)).toBeVisible();
    await expect(canvas.queryByRole('status')).toBeNull();
    await expect(canvas.queryByRole('alert')).toBeNull();
    await expect(canvas.queryByRole('note')).toBeNull();
  },
};

/** The five types, GitHub's alerts: each has its colour, its icon and its title. */
export const Types: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <Callout type="note">Something worth knowing, also when you are skimming.</Callout>
      <Callout type="tip">Arrow keys move between the answers.</Callout>
      <Callout type="important">You need this to get the rest right.</Callout>
      <Callout type="warning">The deadline is at midnight, and late entries are not read.</Callout>
      <Callout type="caution">Deleting the course removes the answers of everyone in it.</Callout>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const title of ['Note', 'Tip', 'Important', 'Warning', 'Caution']) {
      await expect(canvas.getByText(title)).toBeVisible();
    }
  },
};

/**
 * A title of your own, as a `Callout.Title` among the children. The type
 * still sets the colour and the icon, so pick the one whose meaning is
 * closest. The title can hold more than text.
 */
export const CustomTitle: Story = {
  name: 'Custom title',
  render: () => (
    <div className="flex flex-col gap-4">
      <Callout type="note">
        <Callout.Title>Remember</Callout.Title>A mean is pulled by its extremes; a median is not.
      </Callout>
      <Callout type="tip">
        <Callout.Title>In short</Callout.Title>
        Sort the values and take the middle one.
      </Callout>
      <Callout type="important" icon={<Calendar />}>
        <Callout.Title>
          New this year: <a href="#exam">the digital exam</a>
        </Callout.Title>
        The exam is taken on your own computer.
      </Callout>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Remember')).toBeVisible();
    await expect(canvas.queryByText('Note')).toBeNull();
    await expect(canvas.getByRole('link', { name: 'the digital exam' })).toBeVisible();
  },
};

/** The titles of the types in another language: pass `labels` once, from your translations. */
export const Translated: Story = {
  render: () => {
    const labels = {
      note: 'Merk',
      tip: 'Tips',
      important: 'Viktig',
      warning: 'Advarsel',
      caution: 'Forsiktig',
    };
    return (
      <div className="flex flex-col gap-4" lang="nb">
        <Callout type="tip" labels={labels}>
          Piltastene flytter mellom svarene.
        </Callout>
        <Callout type="caution" labels={labels}>
          Sletter du kurset, forsvinner svarene til alle som tar det.
        </Callout>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Tips')).toBeVisible();
    await expect(canvas.getByText('Forsiktig')).toBeVisible();
  },
};

/** Among paragraphs, with `Callout.Title as="h3"` so the title is in the page outline. */
export const InText: Story = {
  name: 'In running text',
  render: () => (
    <div>
      <Text as="p">
        The mean and the median both describe the middle of a set of values, and they often
        disagree.
      </Text>
      <Callout type="note" marginY="md">
        <Callout.Title as="h3">Median</Callout.Title>
        <p>The middle value when the values are sorted.</p>
        <p>With an even number of values it is the mean of the two in the middle.</p>
      </Callout>
      <Text as="p">Which one to report depends on how the values are spread.</Text>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { level: 3, name: 'Median' })).toBeVisible();
  },
};

/** Three sizes: padding and the step of the title. */
export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <Callout type="tip" size="sm">
        Small, for a sidebar or a tight card.
      </Callout>
      <Callout type="tip" size="md">
        Medium, the default.
      </Callout>
      <Callout type="tip" size="lg">
        Large, for the one thing on the page.
      </Callout>
    </div>
  ),
};
