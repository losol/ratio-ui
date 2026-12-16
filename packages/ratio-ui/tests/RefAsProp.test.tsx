// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { createRef } from 'react';
import type { ComponentProps, ComponentRef } from 'react';
import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, expectTypeOf, it } from 'vitest';
import { Button } from '../src/core/Button';
import type { Link } from '../src/core/Link';
import { TextField } from '../src/forms/Input/TextField';

afterEach(cleanup);

// Components take `ref` as an ordinary prop (React 19). Callers still get the
// same element in the ref, and the same element type from the helper types.

it('hands the ref of the compound Button to its <button>', () => {
  const ref = createRef<HTMLButtonElement>();
  const view = render(<Button ref={ref}>Save</Button>);
  expect(ref.current).toBe(view.getByRole('button', { name: 'Save' }));
});

it('hands the ref of a Button with parts to its <button>', () => {
  const ref = createRef<HTMLButtonElement>();
  const view = render(
    <Button ref={ref}>
      <Button.Label>Save</Button.Label>
    </Button>,
  );
  expect(ref.current).toBe(view.getByRole('button'));
});

it('hands the ref of a TextField to its <input> and <textarea>', () => {
  const inputRef = createRef<HTMLElement>();
  const areaRef = createRef<HTMLElement>();
  const view = render(
    <>
      <TextField name="a" ref={inputRef} />
      <TextField name="b" multiline ref={areaRef} />
    </>,
  );
  expect(inputRef.current).toBe(view.container.querySelector('input[name="a"]'));
  expect(areaRef.current).toBe(view.container.querySelector('textarea[name="b"]'));
});

it('types the ref as the same element as before', () => {
  expectTypeOf<ComponentProps<typeof Button>['ref']>().toEqualTypeOf<
    React.Ref<HTMLButtonElement> | undefined
  >();
  expectTypeOf<ComponentRef<typeof Button>>().toEqualTypeOf<HTMLButtonElement>();
  expectTypeOf<ComponentRef<typeof Link>>().toEqualTypeOf<HTMLElement>();
  expectTypeOf<ComponentProps<typeof TextField>['ref']>().toEqualTypeOf<
    React.Ref<HTMLElement> | undefined
  >();
});
