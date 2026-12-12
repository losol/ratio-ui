// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

// No 'use client': `Image` renders in a server component, with a renderer
// such as next/image, which is a function and cannot cross into a client
// component. With `expandable` it renders the thumbnail itself and hands it,
// already rendered, to `ImageExpander` in `Image.client.tsx`, with plain data.

import type { ComponentType } from 'react';
import { cn } from '../../utils/cn';
import { ImageExpander } from './Image.client';

/** Minimal contract for any renderer (e.g. next/image) */
export interface ImageRendererProps {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
  className?: string;
  [key: string]: unknown;
}

/**
 * What shows through a picture's transparent parts.
 * - `transparent`: the page, as for any picture (default).
 * - `light`: a light neutral in every theme (`--image-stage-bg`), for a
 *   picture with dark lines on no background, such as an ECG strip, which
 *   would vanish on a dark page.
 */
export type ImageSurface = 'transparent' | 'light';

/** Options for an expandable image. */
export interface ImageExpandOptions {
  /** A larger or original file to show when expanded. Defaults to `src`. */
  src?: string;
  /**
   * The dark-theme version of `src` here. Without `src` here, the view uses
   * the picture's own `srcDark`; with it, only this one.
   */
  srcDark?: string;
  /** Intrinsic size of the expanded file, to reserve its space while it loads. */
  width?: number;
  height?: number;
  /** Show a link that opens the file itself in a new tab. @default true */
  showOriginalLink?: boolean;
}

/** Built-in text of `Image`. Each entry falls back to English. */
export interface ImageLabels {
  /** Hint on the picture and start of its button name. @default 'Enlarge image' */
  expand?: string;
  /** Name of the expanded view's close button. @default 'Close image' */
  close?: string;
  /** The link to the file itself. @default 'Open the image in a new tab' */
  openOriginal?: string;
  /** Button that shows the file at its own size. @default 'Actual size' */
  actualSize?: string;
  /** Button that fits the file to the screen again. @default 'Fit to screen' */
  fitToScreen?: string;
}

/** Public props (see fields for details) */
export interface ImageProps {
  /** URL for the image */
  src: string;
  /**
   * A version of the picture for a dark theme, such as a diagram drawn with
   * light lines. It replaces `src` while the theme is dark (`data-theme` or
   * `data-color-scheme`), in CSS, with no JavaScript. It takes the same
   * `alt`, `width` and `height`. Both are rendered and one is hidden, so a
   * lazy picture fetches only the one shown; an eager one fetches both.
   * @beta
   */
  srcDark?: string;
  /** Accessible alt text */
  alt?: string;
  /** Optional caption text */
  caption?: string | null;
  /** Class for the figure element */
  figureClassName?: string;
  /** Class for the rendered image */
  imgClassName?: string;
  /** Class for the wrapper (figure/div) */
  wrapperClassName?: string;
  /** Class for the figcaption */
  figCaptionClassName?: string;
  /** Intrinsic width/height (forwarded to renderer) */
  width?: number;
  height?: number;
  /** Force wrapper semantics */
  as?: 'img' | 'figure';
  /** Loading strategy (lazy or eager) */
  loading?: 'lazy' | 'eager';
  /**
   * What shows through the picture's transparent parts. `light` keeps a
   * transparent picture with dark lines readable in a dark theme.
   * @default 'transparent'
   */
  surface?: ImageSurface;
  /** Optional custom renderer (e.g. NextImage) */
  renderer?: ComponentType<ImageRendererProps>;
  /** Extra props passed to the renderer (e.g. sizes, priority) */
  rendererProps?: Record<string, unknown>;
  /**
   * Lets the reader open the picture as large as the screen allows: the
   * picture becomes a button that opens it in a full-size `Dialog`, fitted to
   * the screen, with a toggle to the file's actual size. `true` opens `src`.
   * An object can point to a larger file and turn the link to it off.
   * @beta
   */
  expandable?: boolean | ImageExpandOptions;
  /** Built-in text. Each entry falls back to English. */
  labels?: ImageLabels;
}

/** Adds the surface's background; the caller's own classes win. */
const surfaced = (className: string, surface: ImageSurface | undefined) =>
  surface === 'light' ? cn('bg-(--image-stage-bg)', className) : className;

/** Native `<img>` fallback, lazy-loaded unless told otherwise. */
const NativeImg = ({ loading, ...rest }: ImageRendererProps) => (
  // biome-ignore lint/a11y/useAltText: `alt` is a required prop of ImageRendererProps and arrives through `rest`
  <img loading={(loading as ImageProps['loading']) ?? 'lazy'} decoding="async" {...rest} />
);

/**
 * Generic Image with optional figure/caption semantics and pluggable renderer.
 * - Default: renders <img|renderer>.
 * - as="figure": wraps in <figure>.
 * - caption: always wraps in <figure> with <figcaption>.
 * - surface="light": a light neutral behind a transparent picture.
 * - srcDark: a version for a dark theme, swapped in CSS.
 * - expandable: the picture (not the caption) becomes a button that opens it
 *   full size. Without it the output is plain markup and ships no JavaScript.
 * @see ImageProps
 * @see ImageRendererProps
 */
export function Image(props: Readonly<ImageProps>) {
  // pick renderer or native <img>
  const Img = props.renderer ?? NativeImg;

  // common image props
  const baseClassName = props.imgClassName ?? 'h-auto max-w-full rounded';
  const imgProps: ImageRendererProps = {
    src: props.src,
    alt: props.alt ?? '',
    width: props.width,
    height: props.height,
    className: surfaced(baseClassName, props.surface),
    loading: props.loading,
    ...props.rendererProps,
  };

  // the picture itself; expandable wraps it in a button, outside the caption.
  // With a dark version, both render and CSS hides the one the theme does not
  // use (`!`, to win over a parent that sets the display of its pictures).
  // The dark version takes no light surface: it is drawn for a dark page.
  const rendered = props.srcDark ? (
    <>
      <Img {...imgProps} className={cn(imgProps.className, 'dark:hidden!')} />
      <Img
        {...imgProps}
        src={props.srcDark}
        className={cn(
          (props.rendererProps?.className as string | undefined) ?? baseClassName,
          'not-dark:hidden!',
        )}
      />
    </>
  ) : (
    <Img {...imgProps} />
  );
  const picture = props.expandable ? (
    <ImageExpander
      src={props.src}
      srcDark={props.srcDark}
      alt={props.alt ?? ''}
      width={props.width}
      height={props.height}
      options={typeof props.expandable === 'object' ? props.expandable : undefined}
      labels={props.labels}
    >
      {rendered}
    </ImageExpander>
  ) : (
    rendered
  );

  // decide wrapper semantics
  const mustBeFigure = Boolean(props.caption) || props.as === 'figure';

  // render figure variant
  if (mustBeFigure) {
    // wrapper class
    const wrapper = props.wrapperClassName ?? 'max-w-lg py-8';
    // caption class
    const cap = props.figCaptionClassName ?? 'mt-2 text-sm text-center text-(--text-subtle)';

    return (
      <figure className={wrapper}>
        {picture}
        {props.caption ? (
          <figcaption className={cap}>
            <p>{props.caption}</p>
          </figcaption>
        ) : null}
      </figure>
    );
  }

  // render simple image (no figure)
  return picture;
}
