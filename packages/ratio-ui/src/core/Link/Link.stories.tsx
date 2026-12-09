import type { Meta, StoryFn } from '@storybook/react-vite';
import type { MouseEvent } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { ShoppingCart } from '../../icons';
import { Button } from '../Button';
import { Link, type LinkProps } from './Link';

const meta: Meta<typeof Link> = {
  component: Link,
  tags: ['autodocs'],
  args: {
    href: '#',
    children: 'Link text',
    variant: undefined,
    block: false,
    linkOverlay: false,
  },
  argTypes: {
    href: { control: 'text' },
    children: { control: 'text' },
    variant: {
      control: { type: 'select' },
      options: [
        undefined,
        'button-primary',
        'button-secondary',
        'button-light',
        'button-outline',
        'button-text',
      ],
      description: 'Style the link as a button',
    },
    block: { control: 'boolean' },
    linkOverlay: { control: 'boolean' },
  },
};

export default meta;

type LinkStory = StoryFn<LinkProps>;

const Template: LinkStory = (args) => <Link {...args} />;

export const Playground = Template.bind({});

export const Default = Template.bind({});
Default.args = {
  href: 'https://example.com',
  children: 'Default link',
};

export const ExternalLink = Template.bind({});
ExternalLink.args = {
  href: 'https://eventuras.com',
  children: 'Visit Eventuras',
};

export const InternalLink = Template.bind({});
InternalLink.args = {
  href: '#/events',
  children: 'Go to events',
};

export const ButtonPrimary = Template.bind({});
ButtonPrimary.args = {
  href: '#',
  variant: 'button-primary',
  children: 'Primary Button Link',
};

export const ButtonSecondary = Template.bind({});
ButtonSecondary.args = {
  href: '#',
  variant: 'button-secondary',
  children: 'Secondary Button Link',
};

export const ButtonOutline = Template.bind({});
ButtonOutline.args = {
  href: '#',
  variant: 'button-outline',
  children: 'Outline Button Link',
};

export const ButtonLight = Template.bind({});
ButtonLight.args = {
  href: '#',
  variant: 'button-light',
  children: 'Light Button Link',
};

export const ButtonText = Template.bind({});
ButtonText.args = {
  href: '#',
  variant: 'button-text',
  children: 'Text Button Link',
};

export const BlockLink = Template.bind({});
BlockLink.args = {
  href: '#',
  block: true,
  children: 'Block level link',
};

export const AllVariants = () => {
  const variants: Array<LinkProps['variant']> = [
    undefined,
    'button-primary',
    'button-secondary',
    'button-outline',
    'button-light',
    'button-text',
  ];

  return (
    <div className="space-y-6">
      <div>
        <h4 className="mb-2 font-semibold">Text Links</h4>
        <div className="space-y-2">
          <div>
            <Link href="#">Default text link</Link>
          </div>
          <div>
            <Link href="#" block>
              Block text link
            </Link>
          </div>
        </div>
      </div>

      <div>
        <h4 className="mb-2 font-semibold">Button Variants</h4>
        <div className="flex flex-wrap gap-2">
          {variants
            .filter((v) => v?.startsWith('button-'))
            .map((variant) => (
              <Link key={variant} href="#" variant={variant}>
                {variant}
              </Link>
            ))}
        </div>
      </div>

      <div className="surface-dark bg-surface p-4 rounded">
        <h4 className="mb-2 font-semibold text-(--text)">On Dark Surface</h4>
        <div className="flex flex-wrap gap-2">
          <Link href="#">Text link</Link>
          <Link href="#" variant="button-primary">
            Primary
          </Link>
          <Link href="#" variant="button-secondary">
            Secondary
          </Link>
        </div>
      </div>
    </div>
  );
};

// Tests
let clickSpy: ReturnType<typeof fn>;

export const LinkTest = {
  render: () => {
    clickSpy = fn();
    const handleClick = (event: MouseEvent) => {
      event.preventDefault();
      clickSpy();
    };

    return (
      <div className="flex flex-col gap-2">
        <Link href="#test" componentProps={{ onClick: handleClick }}>
          Test Link
        </Link>
        <Link href="#button" variant="button-primary" componentProps={{ onClick: handleClick }}>
          Button Link
        </Link>
      </div>
    );
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);

    const textLink = canvas.getByRole('link', { name: 'Test Link' });
    const buttonLink = canvas.getByRole('link', { name: 'Button Link' });

    // Verify links are rendered
    await expect(textLink).toBeInTheDocument();
    await expect(buttonLink).toBeInTheDocument();

    // Test clicks
    await userEvent.click(textLink);
    await expect(clickSpy).toHaveBeenCalledTimes(1);

    await userEvent.click(buttonLink);
    await expect(clickSpy).toHaveBeenCalledTimes(2);
  },
};

/** A button link lines up with a `Button` of the same size next to it. */
export const NextToButton: LinkStory = () => (
  <div className="flex items-center gap-2">
    <Button variant="secondary">Cancel</Button>
    <Link href="#" variant="button-primary">
      Continue
    </Link>
    <Link href="#" variant="button-outline" size="sm">
      Small link
    </Link>
    <Button variant="outline" size="sm">
      Small button
    </Button>
  </div>
);
NextToButton.play = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  const height = (el: HTMLElement) => el.getBoundingClientRect().height;
  await expect(height(canvas.getByRole('link', { name: 'Continue' }))).toBeCloseTo(
    height(canvas.getByRole('button', { name: 'Cancel' })),
    0,
  );
  await expect(height(canvas.getByRole('link', { name: 'Small link' }))).toBeCloseTo(
    height(canvas.getByRole('button', { name: 'Small button' })),
    0,
  );
};

/** `block` makes a button link fill the row and keep its icon/label alignment. */
export const BlockButton: LinkStory = () => (
  <div style={{ width: '20rem' }}>
    <Link href="#" variant="button-primary" block>
      <ShoppingCart size={16} aria-hidden="true" />
      Go to checkout
    </Link>
  </div>
);
BlockButton.play = async ({ canvasElement }) => {
  const link = within(canvasElement).getByRole('link', { name: 'Go to checkout' });
  await expect(getComputedStyle(link).display).toBe('flex');
  await expect(link.getBoundingClientRect().width).toBeCloseTo(
    link.parentElement!.getBoundingClientRect().width,
    0,
  );
};
