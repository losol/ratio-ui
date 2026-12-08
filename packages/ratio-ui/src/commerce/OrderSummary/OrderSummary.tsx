// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type React from 'react';

import { Heading } from '../../core/Heading';
import type { CartLineItemData } from '../CartLineItem';

export interface OrderSummaryData {
  items: CartLineItemData[];
  subtotalExVat: number;
  totalVat: number;
  totalIncVat: number;
  currency: string;
}

/** Built-in text of `OrderSummary`. Each entry falls back to English. */
export interface OrderSummaryLabels {
  /** @default 'Subtotal (excl. VAT)' */
  subtotalExVat?: string;
  /** @default 'VAT' */
  vat?: string;
  /** @default 'Total' */
  total?: string;
}

export interface OrderSummaryProps {
  /** Order summary data */
  summary: OrderSummaryData;
  /** Locale for price formatting */
  locale: string;
  /** Format price function */
  formatPrice: (amount: number, currency: string, locale: string) => string;
  /** Title for the summary card. @default 'Order summary' */
  title?: string;
  /** Whether to show VAT breakdown */
  showVatBreakdown?: boolean;
  /** Children to render line items (for customization) */
  children?: React.ReactNode;
  /** Built-in text. Each entry falls back to English. */
  labels?: OrderSummaryLabels;
}

/**
 * OrderSummary - Display order totals and summary
 *
 * @example
 * ```tsx
 * import { OrderSummary } from '@eventuras/ratio-ui/commerce/OrderSummary';
 * import { CartLineItem } from '@eventuras/ratio-ui/commerce/CartLineItem';
 * import { formatPrice } from '@eventuras/core/currency';
 *
 * <OrderSummary
 *   summary={cartSummary}
 *   locale="nb"
 *   formatPrice={formatPrice}
 *   title="Ordresammendrag"
 *   showVatBreakdown
 * >
 *   {cartSummary.items.map(item => (
 *     <CartLineItem key={item.productId} item={item} ... />
 *   ))}
 * </OrderSummary>
 * ```
 */
export const OrderSummary: React.FC<OrderSummaryProps> = ({
  summary,
  locale,
  formatPrice,
  title = 'Order summary',
  showVatBreakdown = false,
  children,
  labels,
}) => {
  const { subtotalExVat = 'Subtotal (excl. VAT)', vat = 'VAT', total = 'Total' } = labels ?? {};

  return (
    <>
      <Heading as="h2" paddingBottom="sm">
        {title}
      </Heading>

      {/* Items */}
      {children && (
        <div className="space-y-4 mb-6 pb-6 border-b border-border-1">
          {children}
        </div>
      )}

      {/* Summary */}
      <div className="space-y-2">
        {showVatBreakdown && (
          <>
            <div className="flex justify-between text-sm text-(--text-muted)">
              <span>{subtotalExVat}</span>
              <span>{formatPrice(summary.subtotalExVat, summary.currency, locale)}</span>
            </div>
            <div className="flex justify-between text-sm text-(--text-muted)">
              <span>{vat}</span>
              <span>{formatPrice(summary.totalVat, summary.currency, locale)}</span>
            </div>
          </>
        )}

        <div className="flex justify-between items-center pt-2 border-t border-border-1">
          <span className="text-lg font-semibold text-(--text)">{total}</span>
          <span className="text-2xl font-bold text-(--text)">
            {formatPrice(summary.totalIncVat, summary.currency, locale)}
          </span>
        </div>
      </div>
    </>
  );
};
