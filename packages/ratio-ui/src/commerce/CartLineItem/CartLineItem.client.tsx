// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

'use client';

// The interactive parts of `CartLineItem`. The line itself stays a server
// component (it takes `formatPrice`, a function a client component could not
// receive from the server); only the handlers it builds live here, so
// `onRemove` and `onQuantityChange` may be server functions.

import type React from 'react';
import type { CartLineItemProps } from './CartLineItem';

type QuantityFieldType = NonNullable<CartLineItemProps['QuantityField']>;

export function CartLineItemQuantity({
  QuantityField,
  productId,
  onQuantityChange,
  onRemove,
  ...field
}: Readonly<
  Omit<React.ComponentProps<QuantityFieldType>, 'onChange'> & {
    QuantityField: QuantityFieldType;
    productId: string;
    onQuantityChange: (productId: string, quantity: number) => void;
    onRemove?: (productId: string) => void;
  }
>) {
  return (
    <QuantityField
      {...field}
      onChange={(nextQuantity: number) => {
        if (nextQuantity === 0 && onRemove) {
          onRemove(productId);
          return;
        }
        onQuantityChange(productId, nextQuantity);
      }}
    />
  );
}

export function CartLineItemRemove({
  productId,
  onRemove,
  children,
}: Readonly<{
  productId: string;
  onRemove: (productId: string) => void;
  children: React.ReactNode;
}>) {
  return (
    <button
      type="button"
      onClick={() => onRemove(productId)}
      className="text-sm text-error-text hover:opacity-80"
    >
      {children}
    </button>
  );
}
