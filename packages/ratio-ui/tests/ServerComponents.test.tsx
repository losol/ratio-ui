import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup } from '@testing-library/react';

import { Button } from '../src/core/Button';
import { Menu } from '../src/core/Menu';
import { Navbar } from '../src/core/Navbar';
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
  });

  it('ProgressRing', () => {
    const html = renderToStaticMarkup(<ProgressRing value={25} max={100} size={120} strokeWidth={8} />);
    const C = 2 * Math.PI * 56;
    expect(html).toContain('class="ratio-progress-ring-fill"');
    expect(html).toContain(`stroke-dashoffset="${C - 0.25 * C}"`);
    expect(html).toContain(`--progress-circumference:${C}`);
  });

  it('Meter', () => {
    const html = renderToStaticMarkup(<Meter value={3} max={4} aria-label="Seats" />);
    expect(html).toContain('ratio-meter-fill');
    expect(html).toContain('width:75%');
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
      expect(() => render(<Menu><Menu.Link href="/x">X</Menu.Link></Menu>)).toThrow(/requires a <Menu.Trigger>/);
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
    expect(close[0].closest('header')).not.toBeNull();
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
