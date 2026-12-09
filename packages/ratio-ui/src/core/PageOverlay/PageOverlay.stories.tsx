import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { PageOverlay } from './PageOverlay';
import { ErrorBlock } from '../../blocks/Error';
import { Button } from '../Button';
import { Link } from '../Link';

const meta: Meta<typeof PageOverlay> = {
  title: 'Core/PageOverlay',
  component: PageOverlay,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
  argTypes: {
    status: {
      control: 'select',
      options: ['neutral', 'error', 'info', 'warning'],
      description: 'Visual status of the overlay',
    },
    fullScreen: {
      control: 'boolean',
      description: 'Whether the overlay should cover the full screen',
    },
  },
};

export default meta;
type Story = StoryObj<typeof PageOverlay>;

export const Default: Story = {
  args: {
    fullScreen: true,
    status: 'neutral',
    'aria-labelledby': 'default-overlay-title',
    children: (
      <div className="text-center">
        <h1 id="default-overlay-title" className="text-4xl font-bold mb-4">
          Default Overlay
        </h1>
        <p className="text-xl">This is the default dark overlay variant</p>
      </div>
    ),
  },
  // Named by its heading. Full screen, it is a modal dialog that takes focus.
  play: async ({ canvasElement }) => {
    const overlay = within(canvasElement).getByRole('dialog', { name: 'Default Overlay' });
    await expect(overlay).toHaveAttribute('aria-modal', 'true');
    await waitFor(() => expect(overlay).toHaveFocus());
  },
};

export const ErrorVariant: Story = {
  args: {
    fullScreen: true,
    status: 'error',
    'aria-label': 'Server Error',
    children: (
      <ErrorBlock type="server-error" status="error">
        <ErrorBlock.Title>Server Error</ErrorBlock.Title>
        <ErrorBlock.Description>
          The server encountered an unexpected error. Please try again later.
        </ErrorBlock.Description>
        <ErrorBlock.Actions>
          <Button variant="primary">Go Home</Button>
        </ErrorBlock.Actions>
      </ErrorBlock>
    ),
  },
};

export const InfoVariant: Story = {
  args: {
    fullScreen: true,
    status: 'info',
    'aria-label': 'Page Not Found',
    children: (
      <ErrorBlock type="not-found" status="info">
        <ErrorBlock.Title>Page Not Found</ErrorBlock.Title>
        <ErrorBlock.Description>
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </ErrorBlock.Description>
        <ErrorBlock.Actions>
          <Button variant="primary">Go Home</Button>
        </ErrorBlock.Actions>
      </ErrorBlock>
    ),
  },
};

export const WarningVariant: Story = {
  args: {
    fullScreen: true,
    status: 'warning',
    'aria-label': 'Maintenance Mode',
    children: (
      <ErrorBlock type="generic" status="warning">
        <ErrorBlock.Title>Maintenance Mode</ErrorBlock.Title>
        <ErrorBlock.Description>
          The system is currently undergoing maintenance. Please check back soon.
        </ErrorBlock.Description>
        <ErrorBlock.Details>Expected completion time: 2 hours</ErrorBlock.Details>
        <ErrorBlock.Actions>
          <Button variant="primary">Check Status</Button>
        </ErrorBlock.Actions>
      </ErrorBlock>
    ),
  },
};

export const WithCustomContent: Story = {
  args: {
    fullScreen: true,
    status: 'neutral',
    'aria-labelledby': 'custom-overlay-title',
    children: (
      <div className="max-w-md mx-auto text-center space-y-6">
        <div>
          <h1 className="text-5xl font-bold mb-2">🚀</h1>
          <h2 id="custom-overlay-title" className="text-3xl font-bold mb-4">
            Coming Soon
          </h2>
          <p className="text-lg mb-6">
            We&apos;re working hard to bring you something amazing. Stay tuned!
          </p>
        </div>
        <div className="flex gap-4 justify-center">
          <Button variant="primary" size="lg">
            Notify Me
          </Button>
          <Button variant="outline" size="lg">
            Learn More
          </Button>
        </div>
      </div>
    ),
  },
};

export const NonFullScreen: Story = {
  // Inline, it covers only its own box: not modal, and focus stays put.
  play: async ({ canvasElement }) => {
    const overlay = within(canvasElement).getByRole('dialog', { name: 'Modal Overlay' });
    await expect(overlay).not.toHaveAttribute('aria-modal');
    await expect(overlay).not.toHaveFocus();
  },
  args: {
    fullScreen: false,
    status: 'info',
    'aria-labelledby': 'inline-overlay-title',
    children: (
      <div className="text-center p-12">
        <h2 id="inline-overlay-title" className="text-2xl font-bold mb-4">
          Modal Overlay
        </h2>
        <p className="mb-4">This overlay is not fullscreen</p>
        <Button variant="primary">Close</Button>
      </div>
    ),
  },
};

export const ErrorWithContactInfo: Story = {
  args: {
    fullScreen: true,
    status: 'error',
    'aria-label': 'Critical Error',
    children: (
      <ErrorBlock type="server-error" status="error">
        <ErrorBlock.Title>Critical Error</ErrorBlock.Title>
        <ErrorBlock.Description>
          A critical error occurred. Our team has been notified and is working on it.
        </ErrorBlock.Description>
        <ErrorBlock.Details>
          <div className="text-sm space-y-2">
            <p className="font-medium">Need immediate help?</p>
            <p>
              Support Email: <Link href="mailto:support@example.com">support@example.com</Link>
            </p>
            <p>
              Phone: <Link href="tel:+1234567890">+1 (234) 567-890</Link>
            </p>
            <p className="text-xs mt-4">Error ID: ERR-2025-10-20-12345</p>
          </div>
        </ErrorBlock.Details>
        <ErrorBlock.Actions>
          <Button variant="primary">Try Again</Button>
          <Button variant="outline">Go Home</Button>
        </ErrorBlock.Actions>
      </ErrorBlock>
    ),
  },
};

function OpenAndCloseDemo() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="p-8">
      <button type="button" onClick={() => setIsOpen(true)}>
        Show overlay
      </button>
      <a href="#behind" className="ml-4 underline">
        A link behind the overlay
      </a>
      {isOpen && (
        <PageOverlay aria-labelledby="open-close-title">
          <h2 id="open-close-title" className="text-2xl font-bold mb-4">
            Unsaved changes
          </h2>
          <button type="button" onClick={() => setIsOpen(false)}>
            Close
          </button>
        </PageOverlay>
      )}
    </div>
  );
}

/**
 * The overlay takes focus when it opens, keeps Tab inside while it is open
 * and gives focus back to the button that opened it.
 */
export const FocusOnOpenAndClose: Story = {
  render: () => <OpenAndCloseDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const opener = canvas.getByRole('button', { name: 'Show overlay' });
    await userEvent.click(opener);

    const overlay = await canvas.findByRole('dialog', { name: 'Unsaved changes' });
    await waitFor(() => expect(overlay).toHaveFocus());

    const close = within(overlay).getByRole('button', { name: 'Close' });
    await userEvent.tab();
    await expect(close).toHaveFocus();
    // Tab wraps around the overlay's controls instead of reaching the page.
    await userEvent.tab();
    await expect(close).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(close).toHaveFocus();
    await expect(canvas.getByRole('link', { name: 'A link behind the overlay' })).not.toHaveFocus();

    await userEvent.click(close);
    await waitFor(() => expect(opener).toHaveFocus());
  },
};
