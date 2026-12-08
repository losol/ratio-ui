import type { Meta, StoryObj } from '@storybook/react-vite';
import { Unauthorized } from './Unauthorized';

/** See: {@link Unauthorized} props (`variant`, `labels`) */
const meta: Meta<typeof Unauthorized> = {
  // ➜ Folder in the sidebar
  title: 'Blocks/Unauthorized',
  // ➜ Component under test
  component: Unauthorized,
  // ➜ Tweak controls in the UI
  argTypes: {
    variant: {
      control: { type: 'inline-radio' },
      options: ['small', 'large'],
    },
  },
  // ➜ Default args used by “Playground”
  args: {
    variant: 'large',
  },
};
export default meta;

type Story = StoryObj<typeof Unauthorized>;

/** ➜ Interactive playground */
export const Playground: Story = {
  // TODO(a11y): fix color-contrast, then drop this override.
  parameters: { a11y: { test: 'todo' } },
};

/** ➜ Compact section variant */
export const Small: Story = {
  // TODO(a11y): fix color-contrast, then drop this override.
  parameters: { a11y: { test: 'todo' } },
  args: { variant: 'small' },
};

/** ➜ Spacious section variant */
export const Large: Story = {
  // TODO(a11y): fix color-contrast, then drop this override.
  parameters: { a11y: { test: 'todo' } },
  args: { variant: 'large' },
};
