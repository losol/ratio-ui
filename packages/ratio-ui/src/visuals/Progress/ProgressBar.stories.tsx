import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { ProgressBar } from './ProgressBar';

const meta: Meta<typeof ProgressBar> = {
  title: 'Visuals/ProgressBar',
  component: ProgressBar,
  parameters: { layout: 'padded' },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100 } },
    max: { control: 'number' },
    color: { control: 'color' },
    height: { control: 'number' },
    label: { control: 'text' },
    showValue: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof ProgressBar>;

export const Default: Story = {
  args: {
    value: 52,
    max: 70,
    color: '#188097',
    label: 'Your score',
  },
  // The visible label names the bar.
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('progressbar', { name: 'Your score' });
    await expect(bar).toHaveAttribute('aria-valuenow', '52');
  },
};

export const Tall: Story = {
  args: {
    value: 80,
    max: 100,
    color: 'var(--color-success-600, #16a34a)',
    height: 14,
    label: 'Progress',
  },
};

/** Without a visible `label`, name the bar with `aria-label`. */
export const NoLabel: Story = {
  args: {
    value: 30,
    max: 100,
    height: 6,
    'aria-label': 'Upload',
  },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('progressbar', { name: 'Upload' }),
    ).toBeInTheDocument();
  },
};

export const Full: Story = {
  args: {
    value: 100,
    max: 100,
    color: 'var(--color-success-600, #16a34a)',
    label: 'Complete',
  },
};

export const Empty: Story = {
  args: {
    value: 0,
    max: 100,
    label: 'Not started',
  },
};
