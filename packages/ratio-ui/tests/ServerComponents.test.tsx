import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup } from '@testing-library/react';

import { Button } from '../src/core/Button';
import { Callout } from '../src/core/Callout';
import { Image } from '../src/core/Image';
import { Panel } from '../src/core/Panel';
import { Menu } from '../src/core/Menu';
import { Navbar } from '../src/core/Navbar';
import { PageOverlay } from '../src/core/PageOverlay';
import { Table } from '../src/core/Table';
import { ChoiceGroup } from '../src/forms/ChoiceGroup';
import { TextField } from '../src/forms/Input/TextField';
import { Drawer } from '../src/layout/Drawer';
import { Meter, ProgressBar, ProgressRing } from '../src/visuals/Progress';

afterEach(cleanup);

// These components render from React Server Components. The checks that need
// a real RSC bundler live in `scripts/check-server-graph.mjs` (run by
// `build`); these cover the behaviour that moved to make that possible.

describe('Progress components render their value on the server', () => {
  // They used to start at 0 and flip a state flag after the first frame, so
  // the server markup always showed an empty bar. The fill-in is CSS now
  // (Progress.css), and the markup carries the real value.
  it('ProgressBar', () => {
    const html = renderToStaticMarkup(<ProgressBar value={40} max={100} />);
    expect(html).toContain('class="ratio-progress-bar-fill"');
    expect(html).toContain('width:40%');
    // The transition is in Progress.css, where reduced motion turns it off.
    expect(html).not.toContain('transition');
  });

  it('ProgressRing', () => {
    const html = renderToStaticMarkup(
      <ProgressRing value={25} max={100} size={120} strokeWidth={8} />,
    );
    const C = 2 * Math.PI * 56;
    expect(html).toContain('class="ratio-progress-ring-fill"');
    expect(html).toContain(`stroke-dashoffset="${C - 0.25 * C}"`);
    expect(html).toContain(`--progress-circumference:${C}`);
    expect(html).not.toContain('transition');
  });

  it('ProgressRing with a threshold mark', () => {
    const html = renderToStaticMarkup(
      <ProgressRing
        value={4}
        max={5}
        size={120}
        strokeWidth={8}
        thresholds={[{ from: 0.8, color: 'success', mark: true }]}
        valueText="4 of 5 correct"
      />,
    );
    // The ring gives up 3px of radius to the mark's overhang.
    const C = 2 * Math.PI * 53;
    expect(html).toContain(`stroke-dashoffset="${C - 0.8 * C}"`);
    expect(html).toContain('stroke="var(--color-success)"');
    expect(html).toContain('data-threshold-mark="0.8"');
    expect(html).toContain('aria-valuetext="4 of 5 correct"');
  });

  it('Meter', () => {
    const html = renderToStaticMarkup(<Meter value={3} max={4} aria-label="Seats" />);
    expect(html).toContain('ratio-meter-fill');
    expect(html).toContain('width:75%');
  });
});

describe('Panel passes HTML attributes to its root', () => {
  it('on a section, a link and a disclosure', () => {
    const attrs = { id: 'p', 'data-testid': 'panel', 'aria-labelledby': 'h' } as const;
    for (const html of [
      renderToStaticMarkup(<Panel {...attrs}>Text</Panel>),
      renderToStaticMarkup(
        <Panel {...attrs} href="/x">
          Text
        </Panel>,
      ),
      renderToStaticMarkup(
        <Panel {...attrs} collapsible>
          Text
        </Panel>,
      ),
    ]) {
      const root = html.slice(0, html.indexOf('>'));
      expect(root).toContain('id="p"');
      expect(root).toContain('data-testid="panel"');
      expect(root).toContain('aria-labelledby="h"');
    }
  });

  it('keeps its own data attributes and the deprecated testId', () => {
    const html = renderToStaticMarkup(
      <Panel status="warning" testId="old" margin="md">
        Text
      </Panel>,
    );
    const root = html.slice(0, html.indexOf('>'));
    expect(root).toContain('data-testid="old"');
    expect(root).toContain('data-status="warning"');
    // Spacing props become classes, not attributes.
    expect(root).not.toContain('margin=');
  });

  it('gives the root to a ref', () => {
    const ref = React.createRef<HTMLElement>();
    render(<Panel ref={ref}>Text</Panel>);
    expect(ref.current?.tagName).toBe('SECTION');
  });
});

describe('Callout renders on the server', () => {
  it('is titled by its type and is not a live region', () => {
    const html = renderToStaticMarkup(<Callout type="tip">Arrow keys move.</Callout>);
    expect(html).toContain('Tip');
    expect(html).toContain('Arrow keys move.');
    expect(html).not.toContain('role=');
  });

  it('passes HTML attributes to its root', () => {
    const html = renderToStaticMarkup(
      <Callout id="c" data-testid="callout" aria-labelledby="h">
        Text
      </Callout>,
    );
    const root = html.slice(0, html.indexOf('>'));
    expect(root).toMatch(/^<section/);
    expect(root).toContain('id="c"');
    expect(root).toContain('data-testid="callout"');
    expect(root).toContain('aria-labelledby="h"');
  });

  it('takes a title of its own, or the labels of another language', () => {
    const own = renderToStaticMarkup(
      <Callout type="note">
        Text
        <Callout.Title as="h3">Remember</Callout.Title>
      </Callout>,
    );
    expect(own).toMatch(/<h3[^>]*>Remember<\/h3>/);
    expect(own).not.toContain('Note');
    // The title goes in the header, wherever it stands among the children.
    expect(own.indexOf('Remember')).toBeLessThan(own.indexOf('Text'));

    const translated = renderToStaticMarkup(
      <Callout type="caution" labels={{ caution: 'Forsiktig' }}>
        Text
      </Callout>,
    );
    expect(translated).toContain('Forsiktig');
    // A type without a label falls back to English.
    expect(renderToStaticMarkup(<Callout labels={{ tip: 'Tips' }}>Text</Callout>)).toContain(
      'Note',
    );
  });
});

describe('Image renders on the server', () => {
  // With `expandable`, the picture is a client button, but the thumbnail and
  // the caption are in the first HTML. The dialog is not, until it opens.
  it('renders the thumbnail inside a named button, and the caption outside it', () => {
    const html = renderToStaticMarkup(
      <Image src="/boat.jpg" alt="A boat" caption="At the quay" expandable />,
    );
    expect(html).toMatch(/<button[^>]*aria-label="Enlarge image: A boat"/);
    expect(html).toContain('src="/boat.jpg"');
    expect(html).toMatch(/<\/button><figcaption/);
    expect(html).not.toContain('role="dialog"');
  });
});

describe('PageOverlay renders its content on the server', () => {
  // The full-screen overlay is a modal dialog with client-side focus
  // handling, but it is not portalled: a server-rendered error page still
  // carries the overlay and its text in the first HTML.
  it('full screen, as a modal dialog', () => {
    const html = renderToStaticMarkup(
      <PageOverlay status="error" aria-label="Fatal error">
        <p>The application stopped.</p>
      </PageOverlay>,
    );
    expect(html).toContain('role="dialog"');
    expect(html).toContain('aria-modal="true"');
    expect(html).toContain('aria-label="Fatal error"');
    expect(html).toContain('The application stopped.');
  });

  it('inline, as a dialog that is not modal', () => {
    const html = renderToStaticMarkup(
      <PageOverlay fullScreen={false} aria-label="Notice">
        <p>Inline notice.</p>
      </PageOverlay>,
    );
    expect(html).toContain('role="dialog"');
    expect(html).not.toContain('aria-modal');
    expect(html).toContain('Inline notice.');
  });
});

describe('Table renders on the server', () => {
  // The scroll container is a client part that measures overflow. The table
  // itself is server markup, and the container starts as no tab stop.
  it('renders the rows inside a container that is no tab stop yet', () => {
    const html = renderToStaticMarkup(
      <Table>
        <Table.Body>
          <Table.Row>
            <Table.Cell>Vellum</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>,
    );
    expect(html).toContain('<td');
    expect(html).toContain('Vellum');
    expect(html).toContain('overflow-x-auto');
    expect(html).not.toContain('tabindex');
  });
});

describe('ChoiceGroup from a Server Component', () => {
  // The parts are statics on a module without the directive, so a server
  // component can name them, and the picked item is in the server markup.
  it('renders radios, with the default value checked', () => {
    const html = renderToStaticMarkup(
      <ChoiceGroup aria-label="Plan" name="plan" defaultValue="team">
        <ChoiceGroup.Item value="free">
          <ChoiceGroup.Indicator />
          <ChoiceGroup.ItemLabel>Free</ChoiceGroup.ItemLabel>
        </ChoiceGroup.Item>
        <ChoiceGroup.Item value="team" status="success">
          <ChoiceGroup.ItemLabel>Team</ChoiceGroup.ItemLabel>
          <ChoiceGroup.ItemStatus>Recommended</ChoiceGroup.ItemStatus>
        </ChoiceGroup.Item>
      </ChoiceGroup>,
    );
    expect(html).toContain('role="radiogroup"');
    expect(html).toContain('data-selection-mode="single"');
    expect(html.match(/type="radio"/g)).toHaveLength(2);
    expect(html).toMatch(
      /<input[^>]*checked=""[^>]*value="team"|<input[^>]*value="team"[^>]*checked=""/,
    );
    expect(html).toContain('data-status="success"');
  });

  it('renders checkboxes when several answers are allowed', () => {
    const html = renderToStaticMarkup(
      <ChoiceGroup selectionMode="multiple" aria-label="Days" defaultValue={['mon']}>
        <ChoiceGroup.Item value="mon">Monday</ChoiceGroup.Item>
        <ChoiceGroup.Item value="tue">Tuesday</ChoiceGroup.Item>
      </ChoiceGroup>,
    );
    expect(html).toContain('data-selection-mode="multiple"');
    expect(html.match(/type="checkbox"/g)).toHaveLength(2);
  });

  it('names an item by its label part once the page has it', async () => {
    render(
      <ChoiceGroup aria-label="Delivery">
        <ChoiceGroup.Item value="post">
          <ChoiceGroup.ItemLabel>By post</ChoiceGroup.ItemLabel>
          <ChoiceGroup.ItemDescription>3 to 5 working days</ChoiceGroup.ItemDescription>
          <ChoiceGroup.ItemMeta>59 kr</ChoiceGroup.ItemMeta>
        </ChoiceGroup.Item>
        <ChoiceGroup.Item value="pickup">Pick up</ChoiceGroup.Item>
      </ChoiceGroup>,
    );
    const post = await screen.findByRole('radio', { name: 'By post' });
    const ids = (post.getAttribute('aria-describedby') ?? '').split(' ');
    expect(ids.map((id) => document.getElementById(id)?.textContent)).toEqual([
      '3 to 5 working days',
      '59 kr',
    ]);
    // An item with no parts keeps the name its <label> gives it.
    const pickup = screen.getByRole('radio', { name: 'Pick up' });
    expect(pickup.hasAttribute('aria-labelledby')).toBe(false);
    expect(pickup.hasAttribute('aria-describedby')).toBe(false);
  });
});

describe('TextField from a Server Component', () => {
  // A Server Component may not create a ref. TextField used to wrap the
  // caller's ref in a callback and always set it, so a server page failed at
  // prerender with "Refs cannot be used in Server Components".
  const control = (el: React.ReactElement) =>
    React.Children.toArray((el.props as { children: React.ReactNode }).children).find(
      (c): c is React.ReactElement<{ ref?: unknown }> =>
        React.isValidElement(c) && (c.type === 'input' || c.type === 'textarea'),
    );

  it('sets no ref on the control when the caller gives none', () => {
    expect(control(TextField({ name: 'email', noWrapper: true }))?.props.ref).toBeUndefined();
    expect(
      control(TextField({ name: 'bio', multiline: true, noWrapper: true }))?.props.ref,
    ).toBeUndefined();
  });

  it("still hands the caller's ref the element, as an object or a callback", () => {
    const object = React.createRef<HTMLElement>();
    let viaCallback: HTMLElement | null = null;
    render(
      <>
        <TextField name="a" label="A" ref={object} />
        <TextField
          name="b"
          label="B"
          multiline
          ref={(el) => {
            viaCallback = el;
          }}
        />
      </>,
    );
    expect(object.current).toBe(screen.getByLabelText('A'));
    expect(viaCallback).toBe(screen.getByLabelText('B'));
  });
});

// The compound roots below now sort their children in the directive-free
// shell (index / Menu.tsx / Drawer.tsx), because a client root receives a
// server caller's children as lazy elements. Client callers go through the
// same shell; these pin that the sorting still works there.

describe('compound children sorted in the server-safe shell', () => {
  it('Menu puts Menu.Header above the list, outside the menu items', async () => {
    render(
      <Menu defaultOpen>
        <Menu.Trigger>Account</Menu.Trigger>
        <Menu.Header>
          <span data-testid="lead">A</span>
          <Menu.Header.Name>Ada Lovelace</Menu.Header.Name>
          <Menu.Header.Email>ada@example.org</Menu.Header.Email>
        </Menu.Header>
        <Menu.Link href="/profile">Profile</Menu.Link>
      </Menu>,
    );
    const menu = await screen.findByRole('menu');
    const name = screen.getByText('Ada Lovelace');
    expect(menu.contains(name)).toBe(false);
    // Meta slots are grouped into their own column, after the lead.
    expect(name.parentElement).toBe(screen.getByText('ada@example.org').parentElement);
    expect(name.parentElement?.contains(screen.getByTestId('lead'))).toBe(false);
    expect(within(menu).getAllByRole('menuitem')).toHaveLength(1);
    expect(menu.getAttribute('aria-labelledby')).toBeTruthy();
  });

  it('Menu without a Menu.Trigger still throws', () => {
    const error = console.error;
    console.error = () => {};
    try {
      expect(() =>
        render(
          <Menu>
            <Menu.Link href="/x">X</Menu.Link>
          </Menu>,
        ),
      ).toThrow(/requires a <Menu.Trigger>/);
    } finally {
      console.error = error;
    }
  });

  it('Drawer with Drawer.Header renders one close button, in the header', () => {
    render(
      <Drawer isOpen onClose={() => {}}>
        <Drawer.Header>
          <Drawer.Heading>Details</Drawer.Heading>
        </Drawer.Header>
        <Drawer.Body>Body</Drawer.Body>
      </Drawer>,
    );
    const dialog = screen.getByRole('dialog');
    const close = within(dialog).getAllByRole('button', { name: 'Close drawer' });
    expect(close).toHaveLength(1);
    expect(close[0]!.closest('header')).not.toBeNull();
  });

  it('Button tightens the pill around Button.Avatar', () => {
    render(
      <Button testId="pill">
        <Button.Avatar name="Ada Lovelace" />
        <Button.Label>Ada</Button.Label>
      </Button>,
    );
    const pill = screen.getByTestId('pill');
    expect(pill.className).toContain('py-1');
    expect(pill.className).not.toContain('py-2');
  });

  it('Navbar stacks Navbar.Row children and moves Navbar.Collapse below the bar', async () => {
    render(
      <Navbar>
        <Navbar.Row>
          <Navbar.Brand>Brand</Navbar.Brand>
          <Navbar.Toggle controls="more" />
        </Navbar.Row>
        <>
          <Navbar.Collapse id="more">Panel</Navbar.Collapse>
        </>
      </Navbar>,
    );
    const nav = screen.getByRole('navigation');
    const inner = nav.firstElementChild as HTMLElement;
    expect(inner.className).toContain('w-full');
    expect(inner.className).not.toContain('flex-wrap');
    await act(async () => {
      fireEvent.click(within(nav).getByRole('button'));
    });
    // The collapse is a sibling after the bar wrapper, not inside it.
    const panel = screen.getByText('Panel');
    expect(inner.contains(panel)).toBe(false);
  });
});
