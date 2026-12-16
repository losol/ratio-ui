import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { TextField } from '../Input/TextField';
import { ErrorSummary } from './ErrorSummary';

/**
 * ErrorSummary lists a form's errors above the form after a failed submit.
 * It takes focus when it appears, and each link focuses its field. Pass the
 * same text to the field's `errorMessage`, so the error shows both in the
 * summary and where the user fixes it.
 */
const meta = {
  title: 'Forms/ErrorSummary',
  component: ErrorSummary,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
} satisfies Meta<typeof ErrorSummary>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { autoFocus: false },
  render: (args) => (
    <ErrorSummary {...args}>
      <ErrorSummary.Title>There are 2 problems</ErrorSummary.Title>
      <ErrorSummary.Item href="#email">Enter a valid email address</ErrorSummary.Item>
      <ErrorSummary.Item href="#name">Enter your name</ErrorSummary.Item>
    </ErrorSummary>
  ),
};

/** A description says what to do next. An item without `href` is an error no field owns. */
export const WithDescription: Story = {
  args: { autoFocus: false },
  render: (args) => (
    <ErrorSummary {...args}>
      <ErrorSummary.Title>Your registration was not sent</ErrorSummary.Title>
      <ErrorSummary.Description>Fix the problem below and send it again.</ErrorSummary.Description>
      <ErrorSummary.Item>The server did not answer. Try again in a minute.</ErrorSummary.Item>
    </ErrorSummary>
  ),
};

/** It takes focus when it appears, and a link focuses its field. */
export const LinksFocusTheirField: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <ErrorSummary {...args}>
        <ErrorSummary.Title>There is a problem</ErrorSummary.Title>
        <ErrorSummary.Item href="#summary-email">Enter a valid email address</ErrorSummary.Item>
      </ErrorSummary>
      <TextField id="summary-email" name="email" type="email" label="Email" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('alert')).toHaveFocus();
    await userEvent.click(canvas.getByRole('link', { name: 'Enter a valid email address' }));
    await expect(canvas.getByLabelText('Email')).toHaveFocus();
  },
};
