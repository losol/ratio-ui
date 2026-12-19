// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render } from '@testing-library/react';
import { type ComponentProps, createRef } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { CartLineItem, type CartLineItemData, type CartLineItemProps } from './CartLineItem';

afterEach(cleanup);

const item: CartLineItemData = {
  productId: 'p1',
  title: 'Course fee',
  quantity: 2,
  pricePerUnitIncVat: 100,
  vatAmount: 20,
  lineTotalIncVat: 200,
  currency: 'NOK',
};

const formatPrice = (amount: number, currency: string) => `${amount} ${currency}`;

type QuantityFieldProps = ComponentProps<NonNullable<CartLineItemProps['QuantityField']>>;
const received: QuantityFieldProps[] = [];
const QuantityField = (props: QuantityFieldProps) => {
  received.push(props);
  return <input aria-label={props['aria-label']} data-testid={props['data-testid']} readOnly />;
};

describe('CartLineItem HTML attributes', () => {
  it('passes id, data-testid, className and ref to the root', () => {
    const ref = createRef<HTMLDivElement>();
    const view = render(
      <CartLineItem
        item={item}
        locale="en"
        formatPrice={formatPrice}
        id="line-1"
        data-testid="line"
        className="extra"
        ref={ref}
      />,
    );
    const root = view.getByTestId('line');
    expect(root.id).toBe('line-1');
    expect(root.classList.contains('extra')).toBe(true);
    expect(root.classList.contains('flex')).toBe(true);
    expect(ref.current).toBe(root);
  });

  it('still gives the quantity field the id from the deprecated testIdPrefix', () => {
    received.length = 0;
    const view = render(
      <CartLineItem
        item={item}
        locale="en"
        formatPrice={formatPrice}
        showQuantityControls
        onQuantityChange={() => {}}
        QuantityField={QuantityField}
        testIdPrefix="line"
      />,
    );
    expect(view.getByTestId('line-quantity-p1')).toBeTruthy();
    expect(received.at(-1)?.['data-testid']).toBe('line-quantity-p1');
    expect(received.at(-1)?.testId).toBe('line-quantity-p1');
  });
});
