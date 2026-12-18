import type { Meta, StoryFn } from '@storybook/react-vite';
import { Download, Send, Trash2, Pencil } from '../../icons';
import { expect, fn, within } from 'storybook/test';

import { SplitButton, type SplitButtonProps } from './SplitButton';

const meta: Meta<typeof SplitButton> = {
  component: SplitButton,
  title: 'Core/SplitButton',
  tags: ['autodocs'],
  args: {
    variant: 'outline',
    size: 'md',
    isDisabled: false,
    loading: false,
    children: 'Primary Action',
    onPress: fn(),
  },
  argTypes: {
    variant: {
      control: { type: 'select' },
      options: ['primary', 'secondary', 'outline', 'light', 'text'],
    },
    size: {
      control: { type: 'select' },
      options: ['sm', 'md', 'lg'],
    },
    isDisabled: { control: 'boolean' },
    loading: { control: 'boolean' },
    children: { control: 'text' },
  },
};

export default meta;

type SplitButtonStory = StoryFn<SplitButtonProps>;

const Template: SplitButtonStory = (args) => <SplitButton {...args} />;

export const Playground = Template.bind({});
Playground.args = {
  children: 'Download',
  icon: <Download className="w-4 h-4" />,
  actions: [
    { id: 'send', label: 'Send to email', onAction: fn(), icon: <Send className="w-4 h-4" /> },
    { id: 'delete', label: 'Delete', onAction: fn(), icon: <Trash2 className="w-4 h-4" /> },
  ],
};
// The chevron half holds only an icon, so it takes its name from `labels.more`.
Playground.play = async ({ canvasElement }) => {
  const trigger = within(canvasElement).getByRole('button', { name: 'More actions' });
  await expect(trigger).toHaveAttribute('aria-haspopup', 'true');
};

export const Primary = Template.bind({});
Primary.args = {
  variant: 'primary',
  children: 'Save',
  actions: [
    { id: 'save-draft', label: 'Save as draft', onAction: fn() },
    { id: 'save-publish', label: 'Save and publish', onAction: fn() },
  ],
  labels: { more: 'More save options' },
};
Primary.play = async ({ canvasElement }) => {
  await expect(
    within(canvasElement).getByRole('button', { name: 'More save options' }),
  ).toBeInTheDocument();
};

export const WithIcons = Template.bind({});
WithIcons.args = {
  variant: 'outline',
  children: 'Download certificate',
  icon: <Download className="w-4 h-4" />,
  actions: [
    {
      id: 'send',
      label: 'Send to participant',
      onAction: fn(),
      icon: <Send className="w-4 h-4" />,
    },
  ],
};

export const SmallSize = Template.bind({});
SmallSize.args = {
  size: 'sm',
  children: 'Actions',
  actions: [
    { id: 'edit', label: 'Edit', onAction: fn(), icon: <Pencil className="w-4 h-4" /> },
    { id: 'delete', label: 'Delete', onAction: fn(), icon: <Trash2 className="w-4 h-4" /> },
  ],
};

export const LargeSize = Template.bind({});
LargeSize.args = {
  size: 'lg',
  children: 'Export',
  icon: <Download className="w-5 h-5" />,
  actions: [
    { id: 'excel', label: 'Export as Excel', onAction: fn() },
    { id: 'pdf', label: 'Export as PDF', onAction: fn() },
    { id: 'csv', label: 'Export as CSV', onAction: fn() },
  ],
};

export const Loading = Template.bind({});
Loading.args = {
  loading: true,
  children: 'Processing...',
  actions: [{ id: 'action', label: 'Other action', onAction: fn() }],
};

export const Disabled = Template.bind({});
Disabled.args = {
  isDisabled: true,
  children: 'Disabled',
  actions: [{ id: 'action', label: 'Other action', onAction: fn() }],
};

export const AllVariants = () => {
  const variants: SplitButtonProps['variant'][] = [
    'primary',
    'secondary',
    'outline',
    'light',
    'text',
  ];

  const actions = [
    { id: 'action1', label: 'Action 1', onAction: fn() },
    { id: 'action2', label: 'Action 2', onAction: fn() },
  ];

  return (
    <div className="space-y-4">
      {variants.map((variant) => (
        <div key={variant} className="flex items-center gap-4">
          <span className="w-24 text-sm font-medium">{variant}</span>
          <SplitButton variant={variant} onPress={fn()} actions={actions}>
            {variant}
          </SplitButton>
        </div>
      ))}
    </div>
  );
};

export const AllSizes = () => {
  const sizes: SplitButtonProps['size'][] = ['sm', 'md', 'lg'];

  const actions = [{ id: 'action1', label: 'Action 1', onAction: fn() }];

  return (
    <div className="space-y-4">
      {sizes.map((size) => (
        <div key={size} className="flex items-center gap-4">
          <span className="w-16 text-sm font-medium">{size}</span>
          <SplitButton
            size={size}
            onPress={fn()}
            actions={actions}
            icon={<Download className="w-4 h-4" />}
          >
            Size {size}
          </SplitButton>
        </div>
      ))}
    </div>
  );
};
