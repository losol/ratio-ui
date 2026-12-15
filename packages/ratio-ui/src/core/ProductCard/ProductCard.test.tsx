// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ProductCard } from './ProductCard';

afterEach(cleanup);

const base = { title: 'Course', href: '/course', onAddToCart: () => {} };

describe('ProductCard button text', () => {
  it('defaults to English', () => {
    render(<ProductCard {...base} />);
    expect(screen.getByRole('button', { name: 'Add to Cart' })).toBeTruthy();
  });

  it('uses labels.addToCart', () => {
    render(<ProductCard {...base} labels={{ addToCart: 'Legg i handlekurv' }} />);
    expect(screen.getByRole('button', { name: 'Legg i handlekurv' })).toBeTruthy();
  });

  it('still honours the deprecated buttonText', () => {
    render(<ProductCard {...base} buttonText="Buy" />);
    expect(screen.getByRole('button', { name: 'Buy' })).toBeTruthy();
  });

  it('lets labels.addToCart win over buttonText', () => {
    render(<ProductCard {...base} buttonText="Buy" labels={{ addToCart: 'Kjøp' }} />);
    expect(screen.getByRole('button', { name: 'Kjøp' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Buy' })).toBeNull();
  });
});
