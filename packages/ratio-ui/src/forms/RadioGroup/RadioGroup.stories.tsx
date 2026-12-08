import type { Meta, StoryFn } from '@storybook/react-vite';
import { RadioGroup, type RadioGroupProps } from './RadioGroup';
import { useState } from 'react';
import { expect, within } from 'storybook/test';

const meta: Meta<typeof RadioGroup> = {
  component: RadioGroup,
  tags: ['autodocs'],
};

export default meta;

type RadioGroupStory = StoryFn<RadioGroupProps>;

export const Playground: RadioGroupStory = () => {
  const [value, setValue] = useState('option1');

  return (
    <RadioGroup
      name="demo"
      value={value}
      onChange={setValue}
      options={[
        { value: 'option1', label: 'Option 1' },
        { value: 'option2', label: 'Option 2' },
        { value: 'option3', label: 'Option 3' },
      ]}
    />
  );
};

export const WithLabel: RadioGroupStory = () => {
  const [value, setValue] = useState('standard');

  return (
    <RadioGroup
      name="shipping"
      label="Select Shipping Method"
      value={value}
      onChange={setValue}
      options={[
        { value: 'standard', label: 'Standard Shipping', price: '59 kr' },
        { value: 'express', label: 'Express Shipping', price: '99 kr' },
        { value: 'pickup', label: 'Store Pickup', price: 'Free' },
      ]}
    />
  );
};

export const WithDescriptions: RadioGroupStory = () => {
  const [value, setValue] = useState('basic');

  return (
    <RadioGroup
      name="plan"
      label="Choose a Plan"
      value={value}
      onChange={setValue}
      options={[
        {
          value: 'basic',
          label: 'Basic Plan',
          description: 'Perfect for individuals just getting started',
          price: '99 kr/month',
        },
        {
          value: 'pro',
          label: 'Pro Plan',
          description: 'For professionals who need advanced features',
          price: '299 kr/month',
        },
        {
          value: 'enterprise',
          label: 'Enterprise Plan',
          description: 'Custom solutions for large organizations',
          price: 'Contact us',
        },
      ]}
    />
  );
};

// Each radio is named by its label alone; the description and price describe it.
WithDescriptions.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  await expect(canvas.getByRole('radiogroup', { name: 'Choose a Plan' })).toBeInTheDocument();
  const pro = canvas.getByRole('radio', { name: 'Pro Plan' });
  await expect(pro).toHaveAccessibleDescription(
    'For professionals who need advanced features 299 kr/month',
  );
};

export const WithDisabledOption: RadioGroupStory = () => {
  const [value, setValue] = useState('available1');

  return (
    <RadioGroup
      name="product"
      label="Select Product"
      value={value}
      onChange={setValue}
      options={[
        { value: 'available1', label: 'Available Product 1', price: '199 kr' },
        { value: 'unavailable', label: 'Out of Stock', price: '249 kr', disabled: true },
        { value: 'available2', label: 'Available Product 2', price: '299 kr' },
      ]}
    />
  );
};

export const AllDisabled: RadioGroupStory = () => {
  const [value, setValue] = useState('option1');

  return (
    <RadioGroup
      name="disabled-group"
      label="Disabled Group"
      value={value}
      onChange={setValue}
      disabled
      options={[
        { value: 'option1', label: 'Option 1' },
        { value: 'option2', label: 'Option 2' },
        { value: 'option3', label: 'Option 3' },
      ]}
    />
  );
};

export const WithError: RadioGroupStory = () => {
  const [value, setValue] = useState('');

  return (
    <RadioGroup
      name="required"
      label="Select an Option (Required)"
      value={value}
      onChange={setValue}
      error="Please select an option"
      options={[
        { value: 'option1', label: 'Option 1' },
        { value: 'option2', label: 'Option 2' },
        { value: 'option3', label: 'Option 3' },
      ]}
    />
  );
};

// The group carries the error: invalid, and described by the message.
WithError.play = async ({ canvasElement }) => {
  const group = within(canvasElement).getByRole('radiogroup', {
    name: 'Select an Option (Required)',
  });
  await expect(group).toHaveAttribute('aria-invalid', 'true');
  await expect(group).toHaveAccessibleDescription('Please select an option');
};

export const PaymentMethod: RadioGroupStory = () => {
  const [value, setValue] = useState('card');

  return (
    <RadioGroup
      name="payment"
      label="Payment Method"
      value={value}
      onChange={setValue}
      options={[
        { value: 'card', label: 'Credit Card', description: 'Pay with Visa, Mastercard or Amex' },
        { value: 'vipps', label: 'Vipps', description: 'Pay with your Vipps account' },
        { value: 'invoice', label: 'Invoice', description: 'Pay within 30 days' },
      ]}
    />
  );
};
