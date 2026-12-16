// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

import type React from 'react';
import NextLink from 'next/link';

// Import core Link component from ratio-ui
import { Link as CoreLink, type LinkProps } from '@eventuras/ratio-ui/core/Link';

export function Link(
  props: Omit<LinkProps, 'component' | 'ref'> & { ref?: React.Ref<HTMLAnchorElement> },
) {
  return <CoreLink component={NextLink} {...props} />;
}

Link.displayName = 'NextLink';
export default Link;
