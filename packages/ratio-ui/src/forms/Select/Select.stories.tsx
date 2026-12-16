// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { Select } from './Select';

const meta: Meta<typeof Select> = {
  title: 'Forms/Select',
  component: Select,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Accessible select dropdown built on React Aria. Keyboard navigation, focus management, and React Aria selection props (`value` / `defaultValue` / `onChange`). The older `selectedKey` / `defaultSelectedKey` / `onSelectionChange` still work but are deprecated, as they are in React Aria.',
      },
    },
  },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    size: { control: 'radio', options: ['sm', 'md', 'lg'] },
    isDisabled: { control: 'boolean' },
    isRequired: { control: 'boolean' },
    isInvalid: { control: 'boolean' },
    onChange: { action: 'changed' },
  },
  decorators: [
    (Story) => (
      <div style={{ minWidth: 280 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

// Demo data teaches something: the branches of philosophy, and the thinkers
// behind them — not filler.
const disciplines = [
  { value: 'logic', label: 'Logic' },
  { value: 'ethics', label: 'Ethics' },
  { value: 'metaphysics', label: 'Metaphysics' },
  { value: 'epistemology', label: 'Epistemology' },
  { value: 'aesthetics', label: 'Aesthetics' },
];

const philosophers = [
  { value: 'socrates', label: 'Socrates' },
  { value: 'plato', label: 'Plato' },
  { value: 'aristotle', label: 'Aristotle' },
  { value: 'descartes', label: 'Descartes' },
  { value: 'spinoza', label: 'Spinoza' },
  { value: 'hume', label: 'Hume' },
  { value: 'kant', label: 'Kant' },
  { value: 'hegel', label: 'Hegel' },
  { value: 'nietzsche', label: 'Nietzsche' },
  { value: 'arendt', label: 'Arendt' },
  { value: 'wittgenstein', label: 'Wittgenstein' },
];

/** Basic usage — click to open, pick an option, verify it shows. */
export const Basic: Story = {
  args: {
    label: 'Branch of philosophy',
    placeholder: 'Choose a branch…',
    options: disciplines,
  },
  render: (args) => <Select {...args} data-testid="discipline-select" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = within(canvas.getByTestId('discipline-select')).getByRole('button');
    await expect(trigger).toHaveTextContent('Choose a branch…');

    await userEvent.click(trigger);
    const option = within(document.body).getByRole('option', { name: 'Ethics' });
    // The list is at least as wide as the trigger it opens from.
    const list = within(document.body).getByRole('listbox');
    await expect(list.getBoundingClientRect().width).toBeGreaterThanOrEqual(
      trigger.getBoundingClientRect().width - 2,
    );
    await userEvent.click(option);

    await expect(trigger).toHaveTextContent('Ethics');
  },
};

/** The three sizes: `sm` · `md` (default) · `lg` — same scale as Button. */
export const Sizes: Story = {
  args: { options: disciplines },
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {(['sm', 'md', 'lg'] as const).map((s) => (
        <Select key={s} label={s} size={s} options={disciplines} defaultValue="logic" />
      ))}
    </div>
  ),
};

/** Without a visible label — pass `aria-label` instead. */
export const WithoutLabel: Story = {
  args: {
    'aria-label': 'Branch of philosophy',
    placeholder: 'Choose a branch…',
    options: disciplines,
  },
};

/** Pre-selected via `defaultValue` (uncontrolled): it starts there and still changes. */
export const DefaultSelected: Story = {
  args: {
    label: 'Branch of philosophy',
    options: disciplines,
    defaultValue: 'metaphysics',
  },
  render: (args) => <Select {...args} data-testid="default-select" />,
  play: async ({ canvasElement }) => {
    const trigger = within(within(canvasElement).getByTestId('default-select')).getByRole('button');
    await expect(trigger).toHaveTextContent('Metaphysics');

    await userEvent.click(trigger);
    await userEvent.click(within(document.body).getByRole('option', { name: 'Logic' }));

    await expect(trigger).toHaveTextContent('Logic');
  },
};

/** Disabled control. */
export const Disabled: Story = {
  args: {
    label: 'Branch of philosophy',
    placeholder: 'Unavailable…',
    options: disciplines,
    isDisabled: true,
  },
};

/** Individual options can be disabled — e.g. not offered this term. */
export const DisabledOptions: Story = {
  args: {
    label: 'Seminar',
    placeholder: 'Choose…',
    options: [
      { value: 'logic', label: 'Logic' },
      { value: 'ethics', label: 'Ethics (full)', disabled: true },
      { value: 'metaphysics', label: 'Metaphysics' },
      { value: 'aesthetics', label: 'Aesthetics (full)', disabled: true },
    ],
  },
};

/** Invalid state — red border + `aria-invalid`. */
export const Invalid: Story = {
  args: {
    label: 'Branch of philosophy',
    placeholder: 'Selection required…',
    options: disciplines,
    isInvalid: true,
  },
};

/** `errorMessage` shows the text below the trigger and implies the invalid state. */
export const WithErrorMessage: Story = {
  args: {
    label: 'Branch of philosophy',
    placeholder: 'Selection required…',
    options: disciplines,
    errorMessage: 'Choose a branch to continue',
  },
};

/** A longer list scrolls within the popover. */
export const LongList: Story = {
  args: {
    label: 'Favourite thinker',
    placeholder: 'Choose a philosopher…',
    options: philosophers,
  },
};

/**
 * Controlled via `value` + `onChange`. The play test picks an option and
 * asserts the mirrored state updates, so `onChange` must fire, and then
 * clears the state from outside to check the select follows `value`.
 */
const ControlledExample = () => {
  const [field, setField] = useState<string | null>(null);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Select
        label="Primary field"
        placeholder="Choose…"
        options={disciplines}
        value={field}
        onChange={setField}
        data-testid="controlled-select"
      />
      <p data-testid="selected-field" style={{ fontSize: 13, color: 'var(--text-muted)' }}>
        Selected: {field ?? 'none'}
      </p>
      <button type="button" onClick={() => setField(null)}>
        Clear
      </button>
    </div>
  );
};

export const Controlled: Story = {
  args: { options: disciplines },
  render: () => <ControlledExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = within(canvas.getByTestId('controlled-select')).getByRole('button');
    await expect(canvas.getByTestId('selected-field')).toHaveTextContent('Selected: none');

    await userEvent.click(trigger);
    const option = within(document.body).getByRole('option', { name: 'Epistemology' });
    await userEvent.click(option);

    await expect(canvas.getByTestId('selected-field')).toHaveTextContent('Selected: epistemology');
    await expect(trigger).toHaveTextContent('Epistemology');

    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }));
    await expect(trigger).toHaveTextContent('Choose…');
  },
};

/**
 * The deprecated `selectedKey` + `onSelectionChange` (2.x) still work the
 * same way. Use `value` + `onChange` in new code.
 */
const DeprecatedSelectedKeyExample = () => {
  const [field, setField] = useState<string | null>('logic');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Select
        label="Primary field"
        options={disciplines}
        selectedKey={field}
        onSelectionChange={setField}
        data-testid="deprecated-select"
      />
      <p data-testid="deprecated-field">Selected: {field ?? 'none'}</p>
    </div>
  );
};

export const DeprecatedSelectedKey: Story = {
  args: { options: disciplines },
  render: () => <DeprecatedSelectedKeyExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = within(canvas.getByTestId('deprecated-select')).getByRole('button');
    await expect(trigger).toHaveTextContent('Logic');

    await userEvent.click(trigger);
    await userEvent.click(within(document.body).getByRole('option', { name: 'Aesthetics' }));

    await expect(canvas.getByTestId('deprecated-field')).toHaveTextContent('Selected: aesthetics');
    await expect(trigger).toHaveTextContent('Aesthetics');
  },
};

/**
 * Both forms at once, as in code that is half migrated: the deprecated
 * `selectedKey` wins over `value` (as it did in 2.x), `defaultSelectedKey`
 * over `defaultValue`, and both `onChange` and `onSelectionChange` fire.
 */
const BothFormsExample = () => {
  const [viaSelectedKey, setViaSelectedKey] = useState<string | null>('ethics');
  const [changes, setChanges] = useState<string[]>([]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Select
        label="Controlled, both forms"
        options={disciplines}
        value="logic"
        onChange={(v) => setChanges((c) => [...c, `onChange:${v}`])}
        selectedKey={viaSelectedKey}
        onSelectionChange={(v) => {
          setViaSelectedKey(v);
          setChanges((c) => [...c, `onSelectionChange:${v}`]);
        }}
        data-testid="both-controlled"
      />
      <Select
        label="Uncontrolled, both forms"
        options={disciplines}
        defaultValue="logic"
        defaultSelectedKey="aesthetics"
        data-testid="both-uncontrolled"
      />
      <p data-testid="both-changes">{changes.join(' ')}</p>
    </div>
  );
};

export const BothForms: Story = {
  args: { options: disciplines },
  render: () => <BothFormsExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const controlled = within(canvas.getByTestId('both-controlled')).getByRole('button');
    await expect(controlled).toHaveTextContent('Ethics');
    await expect(canvas.getByTestId('both-uncontrolled')).toHaveTextContent('Aesthetics');

    await userEvent.click(controlled);
    await userEvent.click(within(document.body).getByRole('option', { name: 'Metaphysics' }));

    await expect(canvas.getByTestId('both-changes')).toHaveTextContent(
      'onChange:metaphysics onSelectionChange:metaphysics',
    );
    await expect(controlled).toHaveTextContent('Metaphysics');
  },
};

/**
 * `className` adds to the default wrapper instead of replacing it: here a
 * fixed width, while the label still sits above the trigger.
 */
export const CustomClassName: Story = {
  args: {
    label: 'Philosopher',
    options: philosophers,
    className: 'w-48',
  },
  render: (args) => <Select {...args} data-testid="philosopher-select" />,
  play: async ({ canvasElement }) => {
    const wrapper = within(canvasElement).getByTestId('philosopher-select');
    await expect(wrapper).toHaveClass('flex', 'flex-col', 'w-48');
    await expect(wrapper).not.toHaveClass('w-full');
  },
};

/** Caller descriptions reach the focusable trigger through React Aria. */
export const AccessibleDescription: Story = {
  args: { options: disciplines },
  render: (args) => (
    <div>
      <p id="discipline-help">Choose your area of study.</p>
      <Select
        {...args}
        label="Discipline"
        aria-describedby="discipline-help"
        data-testid="described-select"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      within(within(canvasElement).getByTestId('described-select')).getByRole('button'),
    ).toHaveAccessibleDescription('Choose your area of study.');
  },
};
