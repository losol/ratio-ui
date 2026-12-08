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
