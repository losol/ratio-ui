// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Navbar } from './index';

describe('Navbar width', () => {
  afterEach(cleanup);

  it('centres a bar with rows', () => {
    render(
      <Navbar elevated aria-label="Main">
        <Navbar.Row>Row</Navbar.Row>
      </Navbar>,
    );
    const classes = screen.getByRole('navigation', { name: 'Main' }).classList;
    expect([...classes]).toEqual(expect.arrayContaining(['container', 'mx-auto', 'm-0', 'p-0']));
  });

  it('keeps a fluid bar with rows full width', () => {
    render(
      <Navbar fluid aria-label="Main">
        <Navbar.Row>Row</Navbar.Row>
      </Navbar>,
    );
    const classes = screen.getByRole('navigation', { name: 'Main' }).classList;
    expect(classes.contains('mx-auto')).toBe(false);
  });
});

describe('Navbar surface', () => {
  afterEach(cleanup);
  const bar = () => [...screen.getByRole('navigation', { name: 'Main' }).classList];

  it('gives surface="dark" a dark scope and a dark fill', () => {
    render(<Navbar surface="dark" aria-label="Main" />);
    expect(bar()).toEqual(expect.arrayContaining(['surface-dark', 'bg-primary-950']));
  });

  it('lets bgColor, glass and elevation replace the fill and keep the scope', () => {
    render(<Navbar surface="dark" bgColor="bg-[#18342C]" aria-label="Main" />);
    expect(bar()).toEqual(expect.arrayContaining(['surface-dark', 'bg-[#18342C]']));
    expect(bar()).not.toContain('bg-primary-950');
    cleanup();
    render(<Navbar surface="dark" glass aria-label="Main" />);
    expect(bar()).toEqual(expect.arrayContaining(['surface-dark', 'bg-surface-glass']));
    expect(bar()).not.toContain('bg-primary-950');
    cleanup();
    render(<Navbar surface="dark" elevated aria-label="Main" />);
    expect(bar()).toContain('bg-card');
    expect(bar()).not.toContain('bg-primary-950');
  });

  it('keeps the deprecated dark as a scope with no fill', () => {
    render(<Navbar dark aria-label="Main" />);
    expect(bar()).toContain('surface-dark');
    expect(bar()).not.toContain('bg-primary-950');
  });
});
