// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SplitButton } from './SplitButton';

afterEach(cleanup);

const actions = [{ id: 'draft', label: 'Save draft', onAction: () => {} }];

describe('SplitButton HTML attributes', () => {
  it('passes id, data-testid and className to the root', () => {
    const view = render(
      <SplitButton
        id="s1"
        data-testid="split"
        className="extra"
        onPress={() => {}}
        actions={actions}
      >
        Save
      </SplitButton>,
    );
    const root = view.container.firstElementChild as HTMLElement;
    expect(root.id).toBe('s1');
    expect(root.getAttribute('data-testid')).toBe('split');
    expect(root.classList.contains('extra')).toBe(true);
    expect(root.classList.contains('inline-flex')).toBe(true);
  });

  it('still honours the deprecated testId', () => {
    const view = render(
      <SplitButton testId="old" onClick={() => {}} actions={actions}>
        Save
      </SplitButton>,
    );
    expect(view.container.firstElementChild?.getAttribute('data-testid')).toBe('old');
  });
});

describe('SplitButton handlers', () => {
  it('runs onPress when the primary half is pressed', () => {
    const onPress = vi.fn();
    const view = render(
      <SplitButton onPress={onPress} actions={actions}>
        Save
      </SplitButton>,
    );
    fireEvent.click(view.getByRole('button', { name: 'Save' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('still runs the deprecated onClick', () => {
    const onClick = vi.fn();
    const view = render(
      <SplitButton onClick={onClick} actions={actions}>
        Save
      </SplitButton>,
    );
    fireEvent.click(view.getByRole('button', { name: 'Save' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('isDisabled disables both halves and wins over the deprecated disabled', () => {
    const onPress = vi.fn();
    const view = render(
      <SplitButton onPress={onPress} actions={actions} isDisabled disabled={false}>
        Save
      </SplitButton>,
    );
    const primary = view.getByRole('button', { name: 'Save' });
    expect(primary).toHaveProperty('disabled', true);
    expect(view.getByRole('button', { name: 'More actions' })).toHaveProperty('disabled', true);
    fireEvent.click(primary);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('still honours the deprecated disabled', () => {
    const view = render(
      <SplitButton actions={actions} disabled>
        Save
      </SplitButton>,
    );
    expect(view.getByRole('button', { name: 'Save' })).toHaveProperty('disabled', true);
  });

  it("runs an action's onAction, and still its deprecated onClick", () => {
    const onAction = vi.fn();
    const onClick = vi.fn();
    const view = render(
      <SplitButton
        actions={[
          { id: 'new', label: 'New name', onAction },
          { id: 'old', label: 'Old name', onClick },
        ]}
      >
        Save
      </SplitButton>,
    );
    fireEvent.click(view.getByRole('button', { name: 'More actions' }));
    fireEvent.click(view.getByRole('menuitem', { name: 'New name' }));
    expect(onAction).toHaveBeenCalledTimes(1);
    fireEvent.click(view.getByRole('button', { name: 'More actions' }));
    fireEvent.click(view.getByRole('menuitem', { name: 'Old name' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
