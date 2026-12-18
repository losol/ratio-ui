// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import { Menu } from './index';

afterEach(cleanup);

describe('Menu HTML attributes', () => {
  it('passes id and data-testid to the trigger', () => {
    const view = render(
      <Menu>
        <Menu.Trigger id="m1" data-testid="account">
          Account
        </Menu.Trigger>
        <Menu.Link href="/profile">Profile</Menu.Link>
      </Menu>,
    );
    const trigger = view.getByRole('button');
    expect(trigger.id).toBe('m1');
    expect(trigger.getAttribute('data-testid')).toBe('account');
  });

  it('keeps the default test id of the trigger, and honours the deprecated testId', () => {
    const bare = render(
      <Menu>
        <Menu.Trigger>Account</Menu.Trigger>
        <Menu.Link href="/profile">Profile</Menu.Link>
      </Menu>,
    );
    expect(bare.getByRole('button').getAttribute('data-testid')).toBe('logged-in-menu-button');
    cleanup();
    const legacy = render(
      <Menu>
        <Menu.Trigger testId="old">Account</Menu.Trigger>
        <Menu.Link href="/profile">Profile</Menu.Link>
      </Menu>,
    );
    expect(legacy.getByRole('button').getAttribute('data-testid')).toBe('old');
  });

  it('passes data-testid and the deprecated testId to items', () => {
    const view = render(
      <Menu defaultOpen>
        <Menu.Trigger>Account</Menu.Trigger>
        <Menu.Link href="/profile" data-testid="profile">
          Profile
        </Menu.Link>
        <Menu.Link href="/settings" testId="old">
          Settings
        </Menu.Link>
        <Menu.Section selectionMode="single" aria-label="Theme" defaultSelectedKeys={['a']}>
          <Menu.Option id="a" data-testid="option-a">
            A
          </Menu.Option>
          <Menu.Option id="b" testId="option-b">
            B
          </Menu.Option>
        </Menu.Section>
      </Menu>,
    );
    const ids = Array.from(document.querySelectorAll('[data-testid]')).map((el) =>
      el.getAttribute('data-testid'),
    );
    expect(ids).toEqual(expect.arrayContaining(['profile', 'old', 'option-a', 'option-b']));
    view.unmount();
  });
});

describe('Menu.Button', () => {
  const renderMenu = (button: ReactNode) =>
    render(
      <Menu defaultOpen>
        <Menu.Trigger>Account</Menu.Trigger>
        {button}
      </Menu>,
    );

  it('runs onAction when chosen', () => {
    const onAction = vi.fn();
    const view = renderMenu(
      <Menu.Button id="logout" onAction={onAction}>
        Log out
      </Menu.Button>,
    );
    fireEvent.click(view.getByRole('menuitem', { name: 'Log out' }));
    expect(onAction).toHaveBeenCalledTimes(1);
    view.unmount();
  });

  it('still runs the deprecated onClick', () => {
    const onClick = vi.fn();
    const view = renderMenu(
      <Menu.Button id="logout" onClick={onClick}>
        Log out
      </Menu.Button>,
    );
    fireEvent.click(view.getByRole('menuitem', { name: 'Log out' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    view.unmount();
  });

  it('runs only onAction when both are given', () => {
    const onAction = vi.fn();
    const onClick = vi.fn();
    const view = renderMenu(
      <Menu.Button id="logout" onAction={onAction} onClick={onClick}>
        Log out
      </Menu.Button>,
    );
    fireEvent.click(view.getByRole('menuitem', { name: 'Log out' }));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
    view.unmount();
  });

  it('takes isDisabled', () => {
    const onAction = vi.fn();
    const view = renderMenu(
      <Menu.Button id="logout" onAction={onAction} isDisabled>
        Log out
      </Menu.Button>,
    );
    const item = view.getByRole('menuitem', { name: 'Log out' });
    expect(item.getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(item);
    expect(onAction).not.toHaveBeenCalled();
    view.unmount();
  });
});
