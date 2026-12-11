// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Badge } from '../../core/Badge';
import { BookOpen, Check, FlaskConical, Landmark, Telescope, X } from '../../icons';
import { Meter } from '../../visuals/Progress';
import { ChoiceGroup } from './ChoiceGroup';

const meta: Meta<typeof ChoiceGroup> = {
  title: 'Forms/ChoiceGroup',
  component: ChoiceGroup,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof ChoiceGroup>;

const DAYS = [
  { value: 'mon', label: 'Monday' },
  { value: 'tue', label: 'Tuesday' },
  { value: 'wed', label: 'Wednesday' },
  { value: 'thu', label: 'Thursday' },
];

const SUBJECTS = [
  { value: 'reading', label: 'Reading', Icon: BookOpen },
  { value: 'science', label: 'Science', Icon: FlaskConical },
  { value: 'space', label: 'Space', Icon: Telescope },
  { value: 'history', label: 'History', Icon: Landmark },
];

const POLL = [
  { value: 'bike', label: 'Bicycle', share: 48, leading: true },
  { value: 'train', label: 'Train', share: 31, leading: false },
  { value: 'car', label: 'Car', share: 21, leading: false },
];

/**
 * One answer. Each item is a radio: the arrow keys move between them, and
 * the group posts as `name` in a form. The price trails the name in
 * `ItemMeta` and is read as part of the item's description.
 */
export const Default: Story = {
  render: () => (
    <ChoiceGroup name="delivery" defaultValue="post" className="max-w-md">
      <ChoiceGroup.Label>Delivery</ChoiceGroup.Label>
      <ChoiceGroup.Description>You can change this until the order ships.</ChoiceGroup.Description>
      <ChoiceGroup.Item value="post">
        <ChoiceGroup.Indicator />
        <ChoiceGroup.ItemLabel>By post</ChoiceGroup.ItemLabel>
        <ChoiceGroup.ItemDescription>3 to 5 working days</ChoiceGroup.ItemDescription>
        <ChoiceGroup.ItemMeta>59 kr</ChoiceGroup.ItemMeta>
      </ChoiceGroup.Item>
      <ChoiceGroup.Item value="express">
        <ChoiceGroup.Indicator />
        <ChoiceGroup.ItemLabel>Express</ChoiceGroup.ItemLabel>
        <ChoiceGroup.ItemDescription>The next working day</ChoiceGroup.ItemDescription>
        <ChoiceGroup.ItemMeta>99 kr</ChoiceGroup.ItemMeta>
      </ChoiceGroup.Item>
      <ChoiceGroup.Item value="pickup">
        <ChoiceGroup.Indicator />
        <ChoiceGroup.ItemLabel>Pick up</ChoiceGroup.ItemLabel>
        <ChoiceGroup.ItemDescription>At the shop, from tomorrow</ChoiceGroup.ItemDescription>
        <ChoiceGroup.ItemMeta>Free</ChoiceGroup.ItemMeta>
      </ChoiceGroup.Item>
    </ChoiceGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole('radiogroup', { name: 'Delivery' });
    await expect(group).toHaveAccessibleDescription('You can change this until the order ships.');

    // The label part is the name; the description and the price describe,
    // ahead of the group's own description, which every radio carries.
    const post = canvas.getByRole('radio', { name: 'By post' });
    await expect(post).toBeChecked();
    await expect(post).toHaveAccessibleDescription(
      expect.stringMatching(/^3 to 5 working days 59 kr/),
    );

    await userEvent.click(canvas.getByText('Pick up'));
    await expect(canvas.getByRole('radio', { name: 'Pick up' })).toBeChecked();
    await expect(post).not.toBeChecked();

    await userEvent.keyboard('{ArrowUp}');
    await expect(canvas.getByRole('radio', { name: 'Express' })).toBeChecked();
  },
};

/**
 * Any number of answers. Each item is a checkbox, and `value` is the list of
 * what is picked. The group is a grid, so `className` sets its columns.
 */
export const Multiple: Story = {
  render: function MultipleStory() {
    const [days, setDays] = useState<string[]>(['tue']);
    return (
      <div className="max-w-md">
        <ChoiceGroup
          selectionMode="multiple"
          name="days"
          value={days}
          onChange={setDays}
          className="grid-cols-2"
        >
          <ChoiceGroup.Label>Which days suit you?</ChoiceGroup.Label>
          {DAYS.map(({ value, label }) => (
            <ChoiceGroup.Item key={value} value={value}>
              <ChoiceGroup.Indicator />
              <ChoiceGroup.ItemLabel>{label}</ChoiceGroup.ItemLabel>
            </ChoiceGroup.Item>
          ))}
        </ChoiceGroup>
        <p className="mt-3 text-sm text-(--text-muted)" data-testid="picked">
          Picked: {days.join(', ') || 'none'}
        </p>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('group', { name: 'Which days suit you?' })).toBeInTheDocument();
    await expect(canvas.getByRole('checkbox', { name: 'Tuesday' })).toBeChecked();

    await userEvent.click(canvas.getByText('Thursday'));
    await expect(canvas.getByTestId('picked')).toHaveTextContent('Picked: tue, thu');

    await userEvent.click(canvas.getByText('Tuesday'));
    await expect(canvas.getByTestId('picked')).toHaveTextContent('Picked: thu');
  },
};

/**
 * Tiles: an icon over a word, with no indicator, since the frame and the
 * tone say which one is picked. The item's own layout is a class away: `flex flex-col`
 * stacks what it holds. Plain content needs no parts; the item is named by
 * its text.
 */
export const Tiles: Story = {
  render: () => (
    <ChoiceGroup
      aria-label="Subject"
      defaultValue="science"
      className="max-w-xl grid-cols-2 sm:grid-cols-4"
    >
      {SUBJECTS.map(({ value, label, Icon }) => (
        <ChoiceGroup.Item
          key={value}
          value={value}
          className="flex flex-col items-center gap-2 font-semibold"
        >
          <Icon aria-hidden="true" className="h-6 w-6" />
          {label}
        </ChoiceGroup.Item>
      ))}
    </ChoiceGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('radio', { name: 'Science' })).toBeChecked();
    await userEvent.click(canvas.getByText('Space'));
    await expect(canvas.getByRole('radio', { name: 'Space' })).toBeChecked();
  },
};

/**
 * An answer that has been looked over. `isReadOnly` keeps it as it was
 * given, and each item's `status` is the verdict: `success` on a picked item
 * is right, `error` is wrong, and `success` on one that was not picked shows
 * what should have been. `ItemStatus` says each verdict in words, so it does
 * not rest on colour.
 */
export const Reviewed: Story = {
  render: () => (
    <ChoiceGroup
      selectionMode="multiple"
      isReadOnly
      defaultValue={['mercury', 'moon']}
      className="max-w-md"
    >
      <ChoiceGroup.Label>Which of these are planets?</ChoiceGroup.Label>
      <ChoiceGroup.Item value="mercury" status="success">
        <ChoiceGroup.Indicator />
        <ChoiceGroup.ItemLabel>Mercury</ChoiceGroup.ItemLabel>
        <ChoiceGroup.ItemStatus>
          <Check aria-hidden="true" className="h-3.5 w-3.5" />
          Right
        </ChoiceGroup.ItemStatus>
      </ChoiceGroup.Item>
      <ChoiceGroup.Item value="moon" status="error">
        <ChoiceGroup.Indicator />
        <ChoiceGroup.ItemLabel>The Moon</ChoiceGroup.ItemLabel>
        <ChoiceGroup.ItemStatus>
          <X aria-hidden="true" className="h-3.5 w-3.5" />
          Not a planet
        </ChoiceGroup.ItemStatus>
      </ChoiceGroup.Item>
      <ChoiceGroup.Item value="neptune" status="success">
        <ChoiceGroup.Indicator />
        <ChoiceGroup.ItemLabel>Neptune</ChoiceGroup.ItemLabel>
        <ChoiceGroup.ItemStatus>You missed this one</ChoiceGroup.ItemStatus>
      </ChoiceGroup.Item>
      <ChoiceGroup.Item value="sirius">
        <ChoiceGroup.Indicator />
        <ChoiceGroup.ItemLabel>Sirius</ChoiceGroup.ItemLabel>
      </ChoiceGroup.Item>
    </ChoiceGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const moon = canvas.getByRole('checkbox', { name: 'The Moon' });
    await expect(moon).toBeChecked();
    await expect(moon).toHaveAccessibleDescription('Not a planet');

    const neptune = canvas.getByRole('checkbox', { name: 'Neptune' });
    await expect(neptune).not.toBeChecked();
    await expect(neptune).toHaveAccessibleDescription('You missed this one');

    // Read-only: a click changes nothing.
    await userEvent.click(canvas.getByText('Sirius'));
    await expect(canvas.getByRole('checkbox', { name: 'Sirius' })).not.toBeChecked();
    await userEvent.click(canvas.getByText('Mercury'));
    await expect(canvas.getByRole('checkbox', { name: 'Mercury' })).toBeChecked();
  },
};

/**
 * The same review with the verdict as a badge. The items take no `status`,
 * so the tiles stay neutral and show only what was picked; a `Badge` in
 * `ItemMeta` says the verdict and is read as the item's description. There
 * is no prop for this: the badge is content like any other.
 */
export const ReviewedWithBadges: Story = {
  render: () => (
    <ChoiceGroup
      selectionMode="multiple"
      isReadOnly
      defaultValue={['mercury', 'moon']}
      className="max-w-md"
    >
      <ChoiceGroup.Label>Which of these are planets?</ChoiceGroup.Label>
      <ChoiceGroup.Item value="mercury">
        <ChoiceGroup.Indicator />
        <ChoiceGroup.ItemLabel>Mercury</ChoiceGroup.ItemLabel>
        <ChoiceGroup.ItemMeta>
          <Badge status="success" variant="soft" className="inline-flex items-center gap-1">
            <Check aria-hidden="true" className="h-3 w-3" />
            Right
          </Badge>
        </ChoiceGroup.ItemMeta>
      </ChoiceGroup.Item>
      <ChoiceGroup.Item value="moon">
        <ChoiceGroup.Indicator />
        <ChoiceGroup.ItemLabel>The Moon</ChoiceGroup.ItemLabel>
        <ChoiceGroup.ItemMeta>
          <Badge status="error" variant="soft" className="inline-flex items-center gap-1">
            <X aria-hidden="true" className="h-3 w-3" />
            Not a planet
          </Badge>
        </ChoiceGroup.ItemMeta>
      </ChoiceGroup.Item>
      <ChoiceGroup.Item value="neptune">
        <ChoiceGroup.Indicator />
        <ChoiceGroup.ItemLabel>Neptune</ChoiceGroup.ItemLabel>
        <ChoiceGroup.ItemMeta>
          <Badge status="success" variant="soft">
            You missed this one
          </Badge>
        </ChoiceGroup.ItemMeta>
      </ChoiceGroup.Item>
      <ChoiceGroup.Item value="sirius">
        <ChoiceGroup.Indicator />
        <ChoiceGroup.ItemLabel>Sirius</ChoiceGroup.ItemLabel>
      </ChoiceGroup.Item>
    </ChoiceGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const moon = canvas.getByRole('checkbox', { name: 'The Moon' });
    await expect(moon).toBeChecked();
    await expect(moon).toHaveAccessibleDescription('Not a planet');
    await expect(moon).not.toHaveAttribute('data-status');

    const neptune = canvas.getByRole('checkbox', { name: 'Neptune' });
    await expect(neptune).not.toBeChecked();
    await expect(neptune).toHaveAccessibleDescription('You missed this one');
  },
};

/**
 * A poll after the vote. `status="info"` marks the leading option, whether
 * or not it is the reader's own; the share trails the name and a `Meter`
 * draws it. Nothing here is special to polls: an item holds any content.
 */
export const PollResults: Story = {
  render: () => (
    <ChoiceGroup isReadOnly defaultValue="train" className="max-w-md">
      <ChoiceGroup.Label>How do you get to the conference?</ChoiceGroup.Label>
      <ChoiceGroup.Description>214 answers. Yours is marked.</ChoiceGroup.Description>
      {POLL.map(({ value, label, share, leading }) => (
        <ChoiceGroup.Item key={value} value={value} status={leading ? 'info' : undefined}>
          <ChoiceGroup.Indicator />
          <ChoiceGroup.ItemLabel>{label}</ChoiceGroup.ItemLabel>
          <ChoiceGroup.ItemMeta>{share} %</ChoiceGroup.ItemMeta>
          {leading && <ChoiceGroup.ItemStatus>Leading</ChoiceGroup.ItemStatus>}
          <Meter
            value={share}
            max={100}
            tone="neutral"
            aria-label={`Share for ${label}`}
            valueText={`${share} %`}
            className="col-span-full mt-2"
          />
        </ChoiceGroup.Item>
      ))}
    </ChoiceGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bike = canvas.getByRole('radio', { name: 'Bicycle' });
    await expect(bike).toHaveAccessibleDescription(expect.stringMatching(/^48 % Leading/));
    await expect(canvas.getByRole('radio', { name: 'Train' })).toBeChecked();
  },
};

/**
 * Time slots. `warning` flags the one that is nearly full, and a slot that
 * is gone is `isDisabled`.
 */
export const Availability: Story = {
  render: () => (
    <ChoiceGroup name="slot" className="max-w-xl sm:grid-cols-3">
      <ChoiceGroup.Label>Pick a time</ChoiceGroup.Label>
      <ChoiceGroup.Item value="09">
        <ChoiceGroup.ItemLabel>09:00</ChoiceGroup.ItemLabel>
        <ChoiceGroup.ItemDescription>12 seats</ChoiceGroup.ItemDescription>
      </ChoiceGroup.Item>
      <ChoiceGroup.Item value="11" status="warning">
        <ChoiceGroup.ItemLabel>11:00</ChoiceGroup.ItemLabel>
        <ChoiceGroup.ItemStatus>2 seats left</ChoiceGroup.ItemStatus>
      </ChoiceGroup.Item>
      <ChoiceGroup.Item value="13" isDisabled>
        <ChoiceGroup.ItemLabel>13:00</ChoiceGroup.ItemLabel>
        <ChoiceGroup.ItemDescription>Full</ChoiceGroup.ItemDescription>
      </ChoiceGroup.Item>
    </ChoiceGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('radio', { name: '13:00' })).toBeDisabled();
    await userEvent.click(canvas.getByText('11:00'));
    await expect(canvas.getByRole('radio', { name: '11:00' })).toBeChecked();
  },
};

/**
 * A required answer that was not given. `isInvalid` shows
 * `ChoiceGroup.ErrorMessage` and ties it to the group as its error.
 */
export const Invalid: Story = {
  render: () => (
    <ChoiceGroup name="plan" isRequired isInvalid className="max-w-md">
      <ChoiceGroup.Label>Plan</ChoiceGroup.Label>
      <ChoiceGroup.Item value="free">
        <ChoiceGroup.Indicator />
        <ChoiceGroup.ItemLabel>Free</ChoiceGroup.ItemLabel>
      </ChoiceGroup.Item>
      <ChoiceGroup.Item value="team">
        <ChoiceGroup.Indicator />
        <ChoiceGroup.ItemLabel>Team</ChoiceGroup.ItemLabel>
      </ChoiceGroup.Item>
      <ChoiceGroup.ErrorMessage>Pick a plan to go on.</ChoiceGroup.ErrorMessage>
    </ChoiceGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole('radiogroup', { name: 'Plan' });
    await expect(group).toHaveAttribute('aria-invalid', 'true');
    await expect(group).toHaveAccessibleDescription('Pick a plan to go on.');
  },
};
