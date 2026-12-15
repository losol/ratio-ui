// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type React from 'react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

export type ValueTileOrientation = 'vertical' | 'horizontal';

export interface ValueTileProps
  extends Omit<React.ComponentProps<'div'>, 'children' | 'className' | 'data-orientation'> {
  /**
   * Display value for the convenience API. When using the compound API,
   * leave this undefined and pass `ValueTile.Value` as a child instead.
   * `undefined` renders an em-dash, matching the prior `NumberCard`
   * loading state.
   */
  number?: number | string;
  /**
   * Caption for the convenience API. Pair with `number`. Use the
   * compound `ValueTile.Caption` for richer markup.
   */
  label?: string;
  /**
   * `vertical` (default) stacks value above caption — used by Hero stat
   * panels and dashboard tiles. `horizontal` lays them out side-by-side
   * with a baseline-aligned row, suited to inline data displays.
   */
  orientation?: ValueTileOrientation;
  children?: ReactNode;
  className?: string;
  /** @deprecated Use `data-testid`. Still honoured until the next major. */
  testId?: string;
}

export interface ValueTileValueProps {
  children?: ReactNode;
  className?: string;
}

export interface ValueTileCaptionProps {
  children?: ReactNode;
  className?: string;
}

// Orientation propagates from root to Caption via a `data-orientation`
// attribute on the root element + Tailwind's named group-data variant.
// CSS-only so ValueTile stays server-component-safe (no React context).

/**
 * Editorial stat tile — a serif display value with a small muted caption.
 *
 * Two APIs:
 * - **Convenience:** pass `number` + `label` for the dashboard pattern
 *   (matches the prior `NumberCard` shape, with the brand's editorial
 *   look).
 * - **Compound:** wrap `ValueTile.Value` and `ValueTile.Caption` for rich
 *   markup — italic accents, multi-token phrases, etc.
 *
 * Has no surface of its own. Wrap in `Card` (e.g.
 * `<Card transparent border>` or `<Card padding="lg" radius="lg"
 * shadow="none">` for the editorial tile look) when you want a
 * border or background.
 *
 * @example
 * ```tsx
 * <ValueTile number={42} label="Total events" />
 *
 * <ValueTile>
 *   <ValueTile.Value>
 *     <em className="text-(--accent-text)">240+</em> articles
 *   </ValueTile.Value>
 *   <ValueTile.Caption>Across reading, writing, research, and craft</ValueTile.Caption>
 * </ValueTile>
 * ```
 */
const ValueTileRoot: React.FC<ValueTileProps> = ({
  number,
  label,
  orientation = 'vertical',
  children,
  className,
  testId,
  ...rest
}) => {
  const layoutClass = orientation === 'horizontal' ? 'flex items-baseline gap-3' : 'flex flex-col';

  const useConvenienceApi = number !== undefined || label !== undefined;
  const inner = useConvenienceApi ? (
    <>
      <ValueTileValue>{number ?? '—'}</ValueTileValue>
      {label && <ValueTileCaption>{label}</ValueTileCaption>}
    </>
  ) : (
    children
  );

  return (
    <div
      {...rest}
      className={cn('group/value-tile', layoutClass, className)}
      data-orientation={orientation}
      {...(testId === undefined ? {} : { 'data-testid': testId })}
    >
      {inner}
    </div>
  );
};

/**
 * Display value slot. Serif, large, follows the semantic `--primary`
 * token (Linseed-600 on light, Linseed-400 on dark) so the value reads
 * on either surface. Wrap accent tokens in `<em>` for the editorial
 * italic-numeral look (HTML `<em>` is italic by default; add a color
 * class for emphasis).
 */
const ValueTileValue: React.FC<ValueTileValueProps> = ({ children, className }) => (
  <div
    className={cn('font-serif text-4xl leading-none tracking-tight text-(--primary)', className)}
  >
    {children}
  </div>
);

/**
 * Caption slot. Small muted line under the value (vertical) or beside it
 * (horizontal). The vertical layout adds a small top margin; horizontal
 * relies on the parent's gap.
 */
const ValueTileCaption: React.FC<ValueTileCaptionProps> = ({ children, className }) => (
  <p
    className={cn(
      'text-sm text-(--text-muted)',
      // Vertical (default) gets a small top margin; horizontal cancels it
      // so the caption sits flush on the same baseline.
      'mt-1.5 group-data-[orientation=horizontal]/value-tile:mt-0',
      className,
    )}
  >
    {children}
  </p>
);

ValueTileRoot.displayName = 'ValueTile';

export const ValueTile = Object.assign(ValueTileRoot, {
  Value: ValueTileValue,
  Caption: ValueTileCaption,
});
