// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { ComponentType } from 'react';

/** Minimal contract for any renderer (e.g. next/image) */
export interface ImageRendererProps {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
  className?: string;
  [key: string]: unknown;
}

/** Public props (see fields for details) */
export interface ImageProps {
  /** URL for the image */
  src: string;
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
  /** Optional custom renderer (e.g. NextImage) */
  renderer?: ComponentType<ImageRendererProps>;
  /** Extra props passed to the renderer (e.g. sizes, priority) */
  rendererProps?: Record<string, unknown>;
}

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
 * @see ImageProps
 * @see ImageRendererProps
 */
export function Image(props: Readonly<ImageProps>) {
  // pick renderer or native <img>
  const Img = props.renderer ?? NativeImg;

  // common image props
  const imgProps: ImageRendererProps = {
    src: props.src,
    alt: props.alt ?? '',
    width: props.width,
    height: props.height,
    className: props.imgClassName ?? 'h-auto max-w-full rounded',
    loading: props.loading,
    ...props.rendererProps,
  };

  // decide wrapper semantics
  const mustBeFigure = Boolean(props.caption) || props.as === 'figure';

  // render figure variant
  if (mustBeFigure) {
    // wrapper class
    const wrapper = props.wrapperClassName ?? 'max-w-lg py-8';
    // caption class
    const cap =
      props.figCaptionClassName ??
      'mt-2 text-sm text-center text-(--text-subtle)';

    return (
      <figure className={wrapper}>
        <Img {...imgProps} />
        {props.caption ? (
          <figcaption className={cap}>
            <p>{props.caption}</p>
          </figcaption>
        ) : null}
      </figure>
    );
  }

  // render simple image (no figure)
  return <Img {...imgProps} />;
}
