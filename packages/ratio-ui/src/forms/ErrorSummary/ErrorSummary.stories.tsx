import type { Meta, StoryObj } from '@storybook/react-vite';
import { useActionState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../../core/Button';
import { Form } from '../common/Form';
import { Checkbox } from '../Input/Checkbox';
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

type Field = 'name' | 'email' | 'terms';

interface RegistrationState {
  errors?: Partial<Record<Field, string>>;
  /** What the user typed: React resets the form after the action. */
  values?: { name: string; email: string; terms: boolean };
  /** Changes per failed submit, so the summary takes focus again. */
  attempt?: number;
  sent?: boolean;
}

/** Stands in for a server function: validate the FormData, return errors. */
async function register(
  previous: RegistrationState,
  formData: FormData,
): Promise<RegistrationState> {
  const values = {
    name: String(formData.get('name') ?? '').trim(),
    email: String(formData.get('email') ?? '').trim(),
    terms: formData.get('terms') === 'on',
  };
  // In form order, so the summary lists them as the user meets the fields.
  const errors: Partial<Record<Field, string>> = {};
  if (!values.name) errors.name = 'Enter your name';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = 'Enter an email address like name@example.com';
  }
  if (!values.terms) errors.terms = 'Accept the terms to register';

  if (Object.keys(errors).length > 0) {
    return { errors, values, attempt: (previous.attempt ?? 0) + 1 };
  }
  return { sent: true };
}

function RegistrationForm() {
  const [state, action, pending] = useActionState(register, {});
  const errors = Object.entries(state.errors ?? {}) as [Field, string][];

  return (
    <Form action={action} noValidate unstyled className="flex max-w-md flex-col gap-4">
      <ErrorSummary key={state.attempt}>
        <ErrorSummary.Title>
          {errors.length === 1 ? 'There is a problem' : `There are ${errors.length} problems`}
        </ErrorSummary.Title>
        {errors.map(([field, message]) => (
          <ErrorSummary.Item key={field} href={`#${field}`}>
            {message}
          </ErrorSummary.Item>
        ))}
      </ErrorSummary>
      {state.sent && <p role="status">Thanks, you are registered.</p>}
      <TextField
        name="name"
        label="Name"
        autoComplete="name"
        defaultValue={state.values?.name}
        errorMessage={state.errors?.name}
        noMargin
      />
      <TextField
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        defaultValue={state.values?.email}
        errorMessage={state.errors?.email}
        noMargin
      />
      <Checkbox
        id="terms"
        name="terms"
        defaultChecked={state.values?.terms}
        errorMessage={state.errors?.terms}
      >
        <Checkbox.Label>I accept the terms</Checkbox.Label>
      </Checkbox>
      <div>
        <Button type="submit" disabled={pending}>
          Register
        </Button>
      </div>
    </Form>
  );
}

/**
 * A whole form with React 19 and no form library: `useActionState` runs the
 * action, the fields submit as FormData, and the action returns the errors.
 * Each field shows its own error, and the summary lists them all. The form
 * sets `noValidate`, so the action, not the browser, decides what is wrong.
 */
export const WithActionState: Story = {
  render: () => <RegistrationForm />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText('Email'), 'not-an-email');
    await userEvent.click(canvas.getByRole('button', { name: 'Register' }));

    const summary = await canvas.findByRole('alert', { name: 'There are 3 problems' });
    await waitFor(() => expect(summary).toHaveFocus());
    // The field keeps what the user typed, and says what is wrong with it.
    const email = canvas.getByLabelText('Email');
    await expect(email).toHaveValue('not-an-email');
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await expect(email).toHaveAccessibleDescription('Enter an email address like name@example.com');

    await userEvent.click(
      canvas.getByRole('link', { name: 'Enter an email address like name@example.com' }),
    );
    await expect(email).toHaveFocus();

    await userEvent.clear(email);
    await userEvent.type(email, 'kari@example.com');
    await userEvent.type(canvas.getByLabelText('Name'), 'Kari Nordmann');
    await userEvent.click(canvas.getByRole('button', { name: 'Register' }));
    await expect(await canvas.findByRole('alert', { name: 'There is a problem' })).toHaveFocus();

    await userEvent.click(canvas.getByLabelText('I accept the terms'));
    await userEvent.click(canvas.getByRole('button', { name: 'Register' }));
    await canvas.findByText('Thanks, you are registered.');
    await expect(canvas.queryByRole('alert')).toBeNull();
  },
};
