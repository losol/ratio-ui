// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type React from 'react';
import { Card, type CardProps } from '../Card/Card';
import { Button } from '../Button';
import { Link } from '../Link/Link';
import { cn } from '../../utils/cn';

export interface ProductCardLabels {
  /**
   * Text of the add-to-cart button.
   * @default 'Add to Cart'
   */
  addToCart?: string;
}

export interface ProductCardProps extends Omit<CardProps, 'children'> {
  /** Product title/name */
  title: string;
  /** Product lead/description text */
  lead?: string;
  /** Formatted price string (e.g. "kr 199,00") */
  price?: string;
  /** Product URL for navigation */
  href: string;
  /** Button click handler for add to cart */
  onAddToCart?: () => void;
  /**
   * Button text, defaults to "Add to Cart".
   * @deprecated Use `labels.addToCart`. Still honoured until the next major.
   * When both are passed, `labels.addToCart` wins.
   */
  buttonText?: string;
  /** Text the component renders itself. Each entry falls back to English. */
  labels?: ProductCardLabels;
  /** Link component to use (e.g. Next.js Link) */
  linkComponent?: React.ElementType;
  /** Optional product image */
  image?: React.ReactNode;
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  title,
  lead,
  price,
  href,
  onAddToCart,
  buttonText,
  labels,
  linkComponent,
  image,
  testId,
  className,
  ...cardProps
}) => {
  const finalButtonText = labels?.addToCart ?? buttonText ?? 'Add to Cart';

  return (
    <Card
      {...cardProps}
      hoverEffect
      className={cn('flex flex-col overflow-hidden', className)}
      padding="none"
      {...(testId === undefined ? {} : { 'data-testid': testId })}
    >
      {/* Product Image (if provided) */}
      {image && <div className="w-full">{image}</div>}

      {/* Product Info - Clickable Link Area */}
      <Link
        href={href}
        component={linkComponent}
        className="flex-1 p-4 no-underline hover:no-underline"
        variant={undefined}
      >
        <h3 className="mb-2 text-lg font-semibold text-(--text) hover:text-(--primary) transition-colors">
          {title}
        </h3>

        {lead && <p className="mb-4 text-sm text-(--text-muted) line-clamp-2">{lead}</p>}

        {price && (
          <div className="mb-4">
            <span className="text-2xl font-bold text-(--text)">{price}</span>
          </div>
        )}
      </Link>

      {/* Action Button */}
      {onAddToCart && (
        <div className="border-t border-border-1 p-4">
          <Button onPress={onAddToCart} variant="primary" block>
            {finalButtonText}
          </Button>
        </div>
      )}
    </Card>
  );
};
