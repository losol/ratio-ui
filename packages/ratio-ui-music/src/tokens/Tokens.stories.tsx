// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties, ReactNode } from 'react';
import { expect, within } from 'storybook/test';

import { BLACK_KEY_WIDTH, pianoLayout, whiteKeyCount } from '../core';

/**
 * The colours of the music controls, from `tokens/music.css`. Each falls back
 * to a ratio-ui token and can be set per scope. The stories draw with inline
 * styles: this package ships plain CSS and no Tailwind classes.
 */
const meta: Meta = {
  title: 'Music/Tokens',
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj;

const GROUPS: { name: string; tokens: string[] }[] = [
  {
    name: 'Piano',
    tokens: [
      '--piano-white',
      '--piano-white-text',
      '--piano-black',
      '--piano-black-text',
      '--piano-border',
      '--piano-down',
      '--piano-right',
      '--piano-right-text',
      '--piano-wrong',
      '--piano-wrong-text',
      '--piano-primary',
      '--piano-accent',
      '--piano-mark',
    ],
  },
  {
    name: 'Pad',
    tokens: [
      '--pad-face',
      '--pad-border',
      '--pad-text',
      '--pad-held',
      '--pad-held-text',
      '--pad-selected-border',
      '--pad-dimmed-face',
      '--pad-dimmed-text',
    ],
  },
  { name: 'Scope', tokens: ['--scope-line', '--scope-grid', '--scope-face', '--scope-border'] },
  {
    name: 'Beat',
    tokens: ['--beat-accent', '--beat-count-in', '--beat-on', '--beat-off', '--beat-lit-text'],
  },
];

const panel: CSSProperties = {
  flex: '1 1 20rem',
  padding: '1.25rem',
  borderRadius: '0.75rem',
  border: '1px solid var(--border-1)',
  background: 'var(--surface)',
  color: 'var(--text)',
};

function Swatch({ token }: Readonly<{ token: string }>) {
  return (
    <li
      data-token={token}
      style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem' }}
    >
      <span
        aria-hidden="true"
        style={{
          width: '1.5rem',
          height: '1.5rem',
          flex: 'none',
          borderRadius: '0.25rem',
          border: '1px solid var(--border-2)',
          background: `var(${token})`,
        }}
      />
      <code>{token}</code>
    </li>
  );
}

function Swatches() {
  return (
    <>
      {GROUPS.map((group) => (
        <section key={group.name} style={{ marginBottom: '1rem' }}>
          <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>{group.name}</div>
          <ul
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(11rem, 1fr))',
              gap: '0.375rem',
              listStyle: 'none',
              margin: 0,
              padding: 0,
            }}
          >
            {group.tokens.map((token) => (
              <Swatch key={token} token={token} />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

/** The same content on the page's own surface and in a `.surface-dark` scope. */
function OnBothSurfaces({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
      <div data-testid="page-surface" style={panel}>
        {children}
      </div>
      <div data-testid="dark-surface" className="surface-dark" style={panel}>
        {children}
      </div>
    </div>
  );
}

/** Every token, on the page and in a `.surface-dark` scope. */
export const Colours: Story = {
  render: () => (
    <OnBothSurfaces>
      <Swatches />
    </OnBothSurfaces>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const page = canvas.getByTestId('page-surface');
    const dark = canvas.getByTestId('dark-surface');
    const read = (scope: HTMLElement, token: string) =>
      getComputedStyle(scope).getPropertyValue(token).trim();

    // music.css is loaded: every token has a value in both scopes.
    for (const token of GROUPS.flatMap((group) => group.tokens)) {
      await expect(read(page, token), token).not.toBe('');
      await expect(read(dark, token), token).not.toBe('');
    }
    // An alias follows the scope it is read in: the dark scope has its own card.
    const face = (scope: HTMLElement) =>
      getComputedStyle(scope.querySelector<HTMLElement>('[data-token="--pad-face"] span')!)
        .backgroundColor;
    await expect(face(dark)).not.toBe(face(canvas.getByTestId('light-probe')));
  },
  decorators: [
    (Story) => (
      <>
        <Story />
        {/* A light scope to compare with, whatever theme the page is in. */}
        <div className="surface-light" data-testid="light-probe" hidden>
          <ul>
            <Swatch token="--pad-face" />
          </ul>
        </div>
      </>
    ),
  ],
};

const KEY_WIDTH = 28;
const KEY_HEIGHT = 96;

/** A drawing of `pianoLayout`: enough to see the maths, not a keyboard to play. */
function KeysSketch({
  from,
  to,
  lit,
}: Readonly<{ from: number; to: number; lit?: Record<number, string> }>) {
  return (
    <div
      role="img"
      aria-label={`Keys ${from} to ${to}`}
      style={{
        position: 'relative',
        width: whiteKeyCount(from, to) * KEY_WIDTH,
        height: KEY_HEIGHT,
      }}
    >
      {pianoLayout(from, to).map((key) => (
        <div
          key={key.midi}
          data-midi={key.midi}
          style={{
            position: 'absolute',
            boxSizing: 'border-box',
            top: 0,
            left: key.x * KEY_WIDTH,
            width: (key.black ? BLACK_KEY_WIDTH : 1) * KEY_WIDTH,
            height: key.black ? KEY_HEIGHT * 0.62 : KEY_HEIGHT,
            zIndex: key.black ? 1 : 0,
            border: '1px solid var(--piano-border)',
            borderRadius: '0 0 4px 4px',
            background:
              lit?.[key.midi] ?? (key.black ? 'var(--piano-black)' : 'var(--piano-white)'),
          }}
        />
      ))}
    </div>
  );
}

/**
 * The piano tokens on keys placed by `pianoLayout` from `/core`: C4 to C6,
 * then a range given as C♯4 to A♯4, which grows to the white keys outside it.
 * A sketch of the layout. The `PianoKeyboard` component is not part of this
 * package yet.
 */
export const PianoLayout: Story = {
  render: () => (
    <OnBothSurfaces>
      <div style={{ display: 'grid', gap: '1rem', overflowX: 'auto' }}>
        <KeysSketch
          from={60}
          to={84}
          lit={{
            64: 'var(--piano-right)',
            66: 'var(--piano-wrong)',
            72: 'var(--piano-primary)',
            76: 'var(--piano-down)',
          }}
        />
        <KeysSketch from={61} to={70} />
      </div>
    </OnBothSurfaces>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const page = within(canvasElement).getByTestId('page-surface');
    const [twoOctaves, fromBlackKeys] = within(page).getAllByRole('img');
    if (!twoOctaves || !fromBlackKeys) throw new Error('Expected two drawings of keys');
    await expect(twoOctaves.querySelectorAll('[data-midi]')).toHaveLength(25);
    // C♯4–A♯4 grows to C4–B4: twelve keys, seven of them white.
    await expect(fromBlackKeys.querySelectorAll('[data-midi]')).toHaveLength(12);
    await expect(fromBlackKeys.style.width).toBe(`${7 * KEY_WIDTH}px`);
  },
};
