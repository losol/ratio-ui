// @eventuras/ratio-ui-music · presentational music controls for ratio-ui
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { PlayToggle } from './PlayToggle';

afterEach(cleanup);

describe('PlayToggle', () => {
  it('says Play while stopped and Stop while playing', () => {
    const { rerender } = render(<PlayToggle playing={false} onPress={() => {}} testId="toggle" />);
    expect(screen.getByRole('button', { name: 'Play' })).toBe(screen.getByTestId('toggle'));

    rerender(<PlayToggle playing onPress={() => {}} testId="toggle" />);
    expect(screen.getByRole('button', { name: 'Stop' })).toBe(screen.getByTestId('toggle'));
    expect(screen.getByTestId('toggle').getAttribute('data-playing')).toBe('true');
  });

  it('swaps its words for the labels it is given', () => {
    const labels = { play: 'Lecture', stop: 'Arrêt' };
    const { rerender } = render(
      <PlayToggle playing={false} onPress={() => {}} labels={labels} testId="toggle" />,
    );
    expect(screen.getByTestId('toggle').textContent).toContain('Lecture');

    rerender(<PlayToggle playing onPress={() => {}} labels={labels} testId="toggle" />);
    expect(screen.getByTestId('toggle').textContent).toContain('Arrêt');
    expect(screen.getByTestId('toggle').textContent).not.toContain('Lecture');
  });

  it('shows a ▶ while stopped and a ■ while playing, hidden from assistive technology', () => {
    const { rerender } = render(<PlayToggle playing={false} onPress={() => {}} testId="toggle" />);
    const icon = () => screen.getByTestId('toggle').querySelector('[aria-hidden="true"]');
    expect(icon()?.textContent).toBe('▶');

    rerender(<PlayToggle playing onPress={() => {}} testId="toggle" />);
    expect(icon()?.textContent).toBe('■');
  });

  it('never sets aria-pressed', () => {
    render(<PlayToggle playing onPress={() => {}} testId="toggle" />);
    expect(screen.getByTestId('toggle').hasAttribute('aria-pressed')).toBe(false);
  });

  it('calls onPress once when pressed', () => {
    const onPress = vi.fn();
    render(<PlayToggle playing={false} onPress={onPress} testId="toggle" />);
    fireEvent.click(screen.getByTestId('toggle'));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledWith();
  });

  it('is disabled, and does not call onPress while it is', () => {
    const onPress = vi.fn();
    render(<PlayToggle playing={false} onPress={onPress} isDisabled testId="toggle" />);
    const button = screen.getByTestId('toggle');
    expect(button.hasAttribute('disabled')).toBe(true);
    fireEvent.click(button);
    expect(onPress).not.toHaveBeenCalled();
  });
});
