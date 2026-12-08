// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

// No 'use client' here, and that is the point — see `core/Navbar/index.tsx`.
// The modal and the context-reading parts live in `Dialog.client.tsx`; the
// compound statics are attached here, onto a plain local function, so
// `<Dialog.Heading>` is a valid element type in a server component too.
// `Content` and `Footer` are plain markup and render on the server.

import type { ReactElement } from 'react';
import { cn } from '../../utils/cn';
import { OverlayEyebrow } from '../overlay-chrome';
import {
  DialogHeader,
  DialogHeading,
  DialogRoot,
  type DialogProps,
  type DialogSlotProps,
} from './Dialog.client';

export type { DialogLabels, DialogProps, DialogSize } from './Dialog.client';

function DialogContent({ children, className }: Readonly<DialogSlotProps>) {
  return (
    <div
      className={cn('min-h-0 grow overflow-y-auto overscroll-contain px-5 pb-4 md:px-6', className)}
    >
      {children}
    </div>
  );
}

function DialogFooter({ children, className }: Readonly<DialogSlotProps>) {
  return (
    <footer
      className={cn(
        'flex shrink-0 flex-wrap items-center justify-end gap-2.5',
        'border-t border-border-1 px-5 pt-3.5 pb-5 md:px-6',
        className,
      )}
    >
      {children}
    </footer>
  );
}

/** Server-safe carrier for the compound statics; renders the client root. */
function DialogShell(props: Readonly<DialogProps>): ReactElement {
  return <DialogRoot {...props} />;
}
DialogShell.displayName = 'Dialog';

export const Dialog = Object.assign(DialogShell, {
  Header: DialogHeader,
  Eyebrow: OverlayEyebrow,
  Heading: DialogHeading,
  Content: DialogContent,
  Footer: DialogFooter,
});
