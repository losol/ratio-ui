// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { isValidElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Image, type ImageRendererProps } from './Image';
import { ImageExpander } from './Image.client';

describe('Image without expandable', () => {
  // The markup must stay exactly what it was before `expandable` existed.
  it('renders a bare img', () => {
    expect(renderToStaticMarkup(<Image src="/a.jpg" alt="A boat" width={400} height={300} />)).toBe(
      '<img loading="lazy" decoding="async" src="/a.jpg" alt="A boat" width="400" height="300" class="h-auto max-w-full rounded"/>',
    );
  });

  it('renders a figure with its caption', () => {
    expect(renderToStaticMarkup(<Image src="/a.jpg" alt="A boat" caption="At the quay" />)).toBe(
      '<figure class="max-w-lg py-8"><img loading="lazy" decoding="async" src="/a.jpg" alt="A boat" class="h-auto max-w-full rounded"/>' +
        '<figcaption class="mt-2 text-sm text-center text-(--text-subtle)"><p>At the quay</p></figcaption></figure>',
    );
  });

  it('renders no button', () => {
    expect(renderToStaticMarkup(<Image src="/a.jpg" alt="A boat" />)).not.toContain('<button');
  });
});

describe('Image surface', () => {
  it('adds the light surface behind the picture', () => {
    expect(renderToStaticMarkup(<Image src="/a.jpg" alt="ECG" surface="light" />)).toContain(
      'class="bg-(--image-stage-bg) h-auto max-w-full rounded"',
    );
  });

  it('leaves the markup as it was when transparent', () => {
    expect(renderToStaticMarkup(<Image src="/a.jpg" alt="ECG" surface="transparent" />)).toBe(
      renderToStaticMarkup(<Image src="/a.jpg" alt="ECG" />),
    );
  });

  it("lets the caller's own background win", () => {
    const html = renderToStaticMarkup(
      <Image src="/a.jpg" alt="ECG" surface="light" imgClassName="bg-white" />,
    );
    expect(html).toContain('class="bg-white"');
  });
});

describe('Image with a dark version', () => {
  it('renders both, each hidden in the other theme', () => {
    const html = renderToStaticMarkup(<Image src="/light.svg" srcDark="/dark.svg" alt="Flow" />);
    expect(html).toContain(
      'src="/light.svg" alt="Flow" class="h-auto max-w-full rounded dark:hidden!"',
    );
    expect(html).toContain(
      'src="/dark.svg" alt="Flow" class="h-auto max-w-full rounded not-dark:hidden!"',
    );
  });

  it('keeps the light surface off the dark version', () => {
    const html = renderToStaticMarkup(
      <Image src="/light.svg" srcDark="/dark.svg" alt="Flow" surface="light" />,
    );
    expect(html).toContain('class="bg-(--image-stage-bg) h-auto max-w-full rounded dark:hidden!"');
    expect(html).toContain('class="h-auto max-w-full rounded not-dark:hidden!"');
  });

  it('hands the dark version to the expanded view as plain data', () => {
    const element = Image({
      src: '/light.svg',
      srcDark: '/dark.svg',
      alt: 'Flow',
      expandable: true,
    }) as ReactElement<Record<string, unknown>>;
    expect(element.type).toBe(ImageExpander);
    expect(element.props.srcDark).toBe('/dark.svg');
  });
});

describe('Image with expandable', () => {
  afterEach(cleanup);

  it('names the button by the hint and the alt text', () => {
    render(<Image src="/a.jpg" alt="A boat" expandable />);
    expect(screen.getByRole('button', { name: 'Enlarge image: A boat' })).toBeTruthy();
  });

  it('names the button by the hint alone when there is no alt text', () => {
    render(<Image src="/a.jpg" expandable labels={{ expand: 'Forstørr bildet' }} />);
    expect(screen.getByRole('button', { name: 'Forstørr bildet' })).toBeTruthy();
  });

  it('keeps the caption outside the button', () => {
    const { container } = render(
      <Image src="/a.jpg" alt="A boat" caption="At the quay" expandable />,
    );
    const button = screen.getByRole('button');
    expect(button.querySelector('img')).toBeTruthy();
    expect(button.contains(container.querySelector('figcaption'))).toBe(false);
  });

  it('renders the thumbnail with the renderer, inside the button', () => {
    const Renderer = ({ src, alt, className }: ImageRendererProps) => (
      <img data-renderer="" src={src} alt={alt} className={className} />
    );
    render(<Image src="/a.jpg" alt="A boat" renderer={Renderer} expandable />);
    expect(screen.getByRole('button').querySelector('img[data-renderer]')).toBeTruthy();
  });

  // A server component can only pass serialisable props to a client
  // component: the renderer is a function and must stay on the server side.
  it('hands the client part only plain data and the rendered thumbnail', () => {
    const Renderer = (props: ImageRendererProps) => <img alt="" {...props} />;
    const element = Image({
      src: '/a.jpg',
      alt: 'A boat',
      renderer: Renderer,
      rendererProps: { sizes: '100vw' },
      expandable: { src: '/a-large.jpg', width: 3000, height: 2000 },
    }) as ReactElement<Record<string, unknown>>;

    expect(element.type).toBe(ImageExpander);
    const { children, ...data } = element.props;
    expect(isValidElement(children)).toBe(true);
    expect(JSON.parse(JSON.stringify(data))).toEqual(data);
    expect(Object.values(data).some((value) => typeof value === 'function')).toBe(false);
  });
});
