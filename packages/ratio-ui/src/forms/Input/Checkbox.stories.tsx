import type { Meta, StoryObj } from '@storybook/react-vite';
import type React from 'react';
import { expect, within } from 'storybook/test';

import { Checkbox, type CheckboxProps } from './Checkbox';

const meta: Meta<typeof Checkbox> = {
  title: 'Forms/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
};

export default meta;

export const Default: React.FC<CheckboxProps> = () => (
  <Checkbox id="default" defaultChecked={false} disabled={false}>
    <Checkbox.Label>Label Here</Checkbox.Label>
    <Checkbox.Description>Description Here</Checkbox.Description>
  </Checkbox>
);

export const CheckedByDefault: React.FC<CheckboxProps> = () => (
  <Checkbox id="checked-by-default" defaultChecked={true} disabled={false}>
    <Checkbox.Label>Label Here</Checkbox.Label>
    <Checkbox.Description>Description Here</Checkbox.Description>
  </Checkbox>
);

export const Disabled: React.FC<CheckboxProps> = () => (
  <Checkbox id="disabled" defaultChecked={false} disabled={true}>
    <Checkbox.Label>Label Here</Checkbox.Label>
    <Checkbox.Description>Description Here</Checkbox.Description>
  </Checkbox>
);

export const WithCustomStyles: React.FC<CheckboxProps> = () => (
  <Checkbox id="custom" className="w-6 h-6 text-red-600 bg-red-100" containerClassName="my-4">
    <Checkbox.Label className="font-bold ml-2 text-red-500">Label Here</Checkbox.Label>
    <Checkbox.Description>Description Here</Checkbox.Description>
  </Checkbox>
);

/** `errorMessage` marks the checkbox invalid and shows the text below it. */
export const Invalid: React.FC<CheckboxProps> = () => (
  <Checkbox id="terms" errorMessage="You must accept the terms to continue">
    <Checkbox.Label>I accept the terms</Checkbox.Label>
  </Checkbox>
);

/**
 * `Checkbox.Description` describes the input: it is read after the label,
 * and joins any `aria-describedby` the caller passes.
 */
export const Described: StoryObj<typeof Checkbox> = {
  render: () => (
    <>
      <Checkbox id="newsletter">
        <Checkbox.Label>Newsletter</Checkbox.Label>
        <Checkbox.Description>One email a month, no more.</Checkbox.Description>
      </Checkbox>
      <p id="newsletter-terms" className="text-sm">
        You can unsubscribe at any time.
      </p>
      <Checkbox id="digest" aria-describedby="newsletter-terms">
        <Checkbox.Label>Weekly digest</Checkbox.Label>
        <Checkbox.Description>Sent on Mondays.</Checkbox.Description>
      </Checkbox>
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('checkbox', { name: 'Newsletter' })).toHaveAccessibleDescription(
      'One email a month, no more.',
    );
    await expect(
      canvas.getByRole('checkbox', { name: 'Weekly digest' }),
    ).toHaveAccessibleDescription('You can unsubscribe at any time. Sent on Mondays.');
  },
};
