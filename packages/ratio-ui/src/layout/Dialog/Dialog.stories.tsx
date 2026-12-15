import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, waitFor } from 'storybook/test';
import { useState } from 'react';
import { Dialog, type DialogProps, type DialogSize } from './Dialog';
import { Button } from '../../core/Button';

const meta: Meta<DialogProps> = {
  title: 'Layout/Dialog',
  component: Dialog,
  args: {
    isOpen: true,
    onClose: () => {},
  },
};
export default meta;

type Story = StoryObj<DialogProps>;

const StatefulDialog = (args: Omit<DialogProps, 'isOpen' | 'onClose' | 'children'>) => {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <Button onPress={() => setOpen(true)}>Open Dialog</Button>
      <Dialog {...args} isOpen={open} onClose={() => setOpen(false)}>
        <Dialog.Heading>Interactive Dialog</Dialog.Heading>
        <Dialog.Content>
          <p>Click outside or press ESC to close.</p>
          <p>You can put any JSX inside here.</p>
        </Dialog.Content>
      </Dialog>
    </div>
  );
};

export const Default: Story = {
  render: (args) => (
    <Dialog {...args}>
      <Dialog.Heading>Default Dialog</Dialog.Heading>
      <Dialog.Content>
        <p>This is the default dialog content.</p>
      </Dialog.Content>
    </Dialog>
  ),
};

export const WithTriggerButton: Story = {
  render: (args) => <StatefulDialog {...args} />,
};

const FamilyHeaderDemo = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onPress={() => setOpen(true)}>Edit participant</Button>
      <Dialog isOpen={open} onClose={() => setOpen(false)}>
        <Dialog.Header>
          <Dialog.Eyebrow>Participant</Dialog.Eyebrow>
          <Dialog.Heading>Edit registration</Dialog.Heading>
        </Dialog.Header>
        <Dialog.Content>
          <p>
            Changes are saved on the registration and confirmed by email. The header above —
            eyebrow, heading, close button — is the same chrome a Drawer renders, because the two
            are one family: a dialog is the centered placement, a drawer the edge placement.
          </p>
        </Dialog.Content>
        <Dialog.Footer>
          <Button variant="secondary" onPress={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onPress={() => setOpen(false)}>Save changes</Button>
        </Dialog.Footer>
      </Dialog>
    </>
  );
};

/**
 * The family anatomy: `Header` wraps an `Eyebrow` and `Heading` and renders
 * the close button for you — identical chrome to `Drawer.Header`, so a panel
 * reads the same whether it interrupts in the center or slides in from an
 * edge. Actions sit right-aligned with the primary last; a drawer would
 * stretch them full width instead.
 */
export const FamilyHeader: Story = {
  render: () => <FamilyHeaderDemo />,
};

const FooterDemo = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onPress={() => setOpen(true)}>Open Dialog</Button>
      <Dialog isOpen={open} onClose={() => setOpen(false)}>
        <Dialog.Heading>Save changes?</Dialog.Heading>
        <Dialog.Content>
          <p>Your edits will be applied to all participants.</p>
        </Dialog.Content>
        <Dialog.Footer>
          <Button variant="secondary" onPress={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onPress={() => setOpen(false)}>Save</Button>
        </Dialog.Footer>
      </Dialog>
    </>
  );
};

export const WithFooter: Story = {
  render: () => <FooterDemo />,
};

/**
 * All size variants side by side. Each button opens a dialog of the
 * corresponding width so layouts with wider forms can pick what fits.
 */
export const Sizes: Story = {
  render: () => {
    const sizes: DialogSize[] = ['sm', 'md', 'lg', 'xl', 'full'];
    const Trigger = ({ size }: { size: DialogSize }) => {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button onPress={() => setOpen(true)}>size=&quot;{size}&quot;</Button>
          <Dialog isOpen={open} onClose={() => setOpen(false)} size={size}>
            <Dialog.Heading>Dialog ({size})</Dialog.Heading>
            <Dialog.Content>
              <p>This panel uses size=&quot;{size}&quot;.</p>
            </Dialog.Content>
          </Dialog>
        </>
      );
    };
    return (
      <div className="flex gap-3">
        {sizes.map((s) => (
          <Trigger key={s} size={s} />
        ))}
      </div>
    );
  },
};

const LongContentDemo = (args: Omit<DialogProps, 'isOpen' | 'onClose' | 'children'>) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onPress={() => setOpen(true)}>Open Dialog</Button>
      <Dialog {...args} isOpen={open} onClose={() => setOpen(false)}>
        <Dialog.Heading>Dialog with Long Content</Dialog.Heading>
        <Dialog.Content>
          <div className="space-y-4">
            {[...Array(20)].map((_, i) => (
              <p key={i}>This is line {i + 1} inside a long dialog.</p>
            ))}
          </div>
        </Dialog.Content>
      </Dialog>
    </>
  );
};

export const LongContent: Story = {
  render: (args) => <LongContentDemo {...args} />,
};

const FullDemo = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onPress={() => setOpen(true)}>Open full-size dialog</Button>
      <Dialog isOpen={open} onClose={() => setOpen(false)} size="full">
        <Dialog.Header>
          <Dialog.Heading>Timeline, 1800–1905</Dialog.Heading>
        </Dialog.Header>
        <Dialog.Content>
          <div
            data-testid="wide-content"
            className="grid h-[150dvh] w-[2400px] place-items-center rounded bg-overlay-hover"
          >
            Wide and tall content: Dialog.Content scrolls both ways.
          </div>
        </Dialog.Content>
      </Dialog>
    </>
  );
};

/**
 * `size="full"` fills the screen less the overlay's gutter, in width and
 * height: for a picture, a map or a wide table. The header, the close button,
 * Escape and the backdrop work as in every other size.
 */
export const Full: Story = {
  render: () => <FullDemo />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open full-size dialog' }));
    const dialog = await screen.findByRole('dialog');
    const panel = dialog.parentElement as HTMLElement;
    const overlay = panel.parentElement as HTMLElement;
    // The panel fills the overlay less its padding (the `p-4` gutter) on each
    // side. Layout sizes, not bounding boxes: the test runner may scale the frame.
    const pad = Number.parseFloat(getComputedStyle(overlay).paddingLeft);
    await expect(Math.abs(panel.offsetWidth - (overlay.clientWidth - 2 * pad))).toBeLessThan(2);
    await expect(Math.abs(panel.offsetHeight - (overlay.clientHeight - 2 * pad))).toBeLessThan(2);
    // Wide content scrolls inside the panel, not the page.
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
    await userEvent.keyboard('{Escape}');
    // Closing re-renders after the key event, and the modal may stay mounted
    // until its exit animation ends, so wait for it to leave.
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  },
};

const NonDismissableDemo = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onPress={() => setOpen(true)}>Open Dialog</Button>
      <Dialog isOpen={open} onClose={() => setOpen(false)} isDismissable={false}>
        <Dialog.Heading>Action required</Dialog.Heading>
        <Dialog.Content>
          <p>
            Clicking the backdrop will not close this dialog. Press Escape or click Continue to
            proceed. Add <code>isKeyboardDismissDisabled</code> too if you also need to disable
            Escape.
          </p>
        </Dialog.Content>
        <Dialog.Footer>
          <Button onPress={() => setOpen(false)}>Continue</Button>
        </Dialog.Footer>
      </Dialog>
    </>
  );
};

/**
 * Dialog that can't be closed by clicking the backdrop. Useful for forced
 * confirmation flows where the user must take an explicit action. Pair with
 * `isKeyboardDismissDisabled` to also disable Escape.
 */
export const NonDismissable: Story = {
  render: () => <NonDismissableDemo />,
};

/** The header's close button is named by `labels.close`. */
export const LocalizedClose: Story = {
  render: () => (
    <Dialog isOpen onClose={() => {}} labels={{ close: 'Lukk dialog' }}>
      <Dialog.Header>
        <Dialog.Heading>Lagre endringer?</Dialog.Heading>
      </Dialog.Header>
      <Dialog.Content>
        <p>Endringene gjelder alle deltakere.</p>
      </Dialog.Content>
    </Dialog>
  ),
  play: async () => {
    // The dialog renders in a portal, outside the canvas.
    await expect(await screen.findByRole('button', { name: 'Lukk dialog' })).toBeInTheDocument();
  },
};
