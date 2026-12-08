// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

// No 'use client' here, and that is the point — see `core/Navbar/index.tsx`.
// The modal and the context-reading parts live in `Drawer.client.tsx`; the
// compound statics are attached here, onto a plain local function, so
// `<Drawer.Header>` is a valid element type in a server component too.
// `Body`, `Footer` and `Eyebrow` are plain markup and render on the server.
// `Header` stays the client export itself, so the shell can find it among the
// children by identity.

import React from 'react';
import { cn } from '../../utils/cn';
import { OverlayEyebrow } from '../overlay-chrome';
import {
  DrawerHeader,
  DrawerHeading,
  DrawerRoot,
  type BodyProps,
  type DrawerProps,
  type EyebrowProps,
  type FooterProps,
  type HeaderProps,
  type HeadingSlotProps,
} from './Drawer.client';

export type { DrawerLabels, DrawerProps, DrawerSide, DrawerSize } from './Drawer.client';

interface DrawerComponent extends React.FC<DrawerProps> {
  Header: React.FC<HeaderProps>;
  Heading: React.FC<HeadingSlotProps>;
  Eyebrow: React.FC<EyebrowProps>;
  Body: React.FC<BodyProps>;
  Footer: React.FC<FooterProps>;
}

const Eyebrow: React.FC<EyebrowProps> = OverlayEyebrow;

const Body: React.FC<BodyProps> = ({ children, className }) => (
  <div
    className={cn('min-h-0 grow overflow-y-auto overscroll-contain px-5 pb-4 md:px-6', className)}
  >
    {children}
  </div>
);

const Footer: React.FC<FooterProps> = ({ children, className }) => (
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

/**
 * Server-safe carrier for the compound statics; renders the client root. It
 * also looks for `Drawer.Header` among the children, which the root cannot do
 * when a server component rendered them (they reach it as lazy elements).
 */
function DrawerShell(props: DrawerProps): React.ReactElement {
  const hasHeader = React.Children.toArray(props.children).some(
    (child) => React.isValidElement(child) && child.type === DrawerHeader,
  );
  return <DrawerRoot {...props} hasHeader={hasHeader} />;
}
DrawerShell.displayName = 'Drawer';

const Drawer: DrawerComponent = Object.assign(DrawerShell, {
  Header: DrawerHeader,
  Heading: DrawerHeading,
  Eyebrow,
  Body,
  Footer,
});

export { Drawer };
