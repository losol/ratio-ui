import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Checkbox, TextField } from '../src/forms';
import { ChoiceGroup } from '../src/forms/ChoiceGroup';
import { Counter } from '../src/forms/Counter';
import { Knob } from '../src/forms/Knob';
import { NumberField } from '../src/forms/NumberField';
import { PhoneInput } from '../src/forms/Input';
import { RadioGroup } from '../src/forms/RadioGroup';
import { SearchField } from '../src/forms/SearchField';
import { Select } from '../src/forms/Select';
import { Switch } from '../src/forms/Switch';
import { ToggleGrid } from '../src/forms/ToggleGrid';

// What each field puts in `new FormData(form)` under its `name`, from its
// default value alone: the contract for `<form action={fn}>` without a form
// library. React Aria fields render a hidden native element for this.
function entries(form: HTMLFormElement) {
  return [...new FormData(form).entries()].map(([k, v]) => [k, String(v)]);
}

function submitted(name: string, form: HTMLFormElement) {
  return new FormData(form).getAll(name).map(String);
}

describe('native form submission', () => {
  afterEach(cleanup);

  it('submits every field under its name, from default values', () => {
    const { container } = render(
      <form>
        <TextField name="text" label="Text" defaultValue="hello" />
        <TextField name="notes" label="Notes" multiline defaultValue="line one" />
        <Checkbox id="agree" name="agree" defaultChecked />
        <Switch name="newsletter" defaultSelected>
          Newsletter
        </Switch>
        <RadioGroup
          name="shipping"
          value="express"
          onChange={() => {}}
          options={[
            { value: 'standard', label: 'Standard' },
            { value: 'express', label: 'Express' },
          ]}
        />
        <Select
          name="role"
          aria-label="Role"
          defaultValue="admin"
          options={[
            { value: 'user', label: 'User' },
            { value: 'admin', label: 'Admin' },
          ]}
        />
        <NumberField name="seats" aria-label="Seats" defaultValue={3} />
        <PhoneInput name="phone" defaultValue="+4712345678" />
        <Counter name="guests" aria-label="Guests" defaultValue={2} />
        <Knob name="cutoff" label="Cutoff" defaultValue={42} />
        <SearchField name="q" aria-label="Search" defaultValue="callis" />
        <ChoiceGroup name="delivery" defaultValue="post" aria-label="Delivery">
          <ChoiceGroup.Item value="post">Post</ChoiceGroup.Item>
          <ChoiceGroup.Item value="pickup">Pickup</ChoiceGroup.Item>
        </ChoiceGroup>
        <ChoiceGroup
          name="extras"
          selectionMode="multiple"
          defaultValue={['gift', 'card']}
          aria-label="Extras"
        >
          <ChoiceGroup.Item value="gift">Gift</ChoiceGroup.Item>
          <ChoiceGroup.Item value="card">Card</ChoiceGroup.Item>
          <ChoiceGroup.Item value="wrap">Wrap</ChoiceGroup.Item>
        </ChoiceGroup>
        <ToggleGrid
          name="slots"
          aria-label="Slots"
          rows={[{ id: 'mon', label: 'Mon' }]}
          columns={[{ id: '9' }, { id: '10' }, { id: '11' }]}
          defaultSelectedKeys={['mon:9', 'mon:11']}
        />
      </form>,
    );
    const form = container.querySelector('form') as HTMLFormElement;

    expect(submitted('text', form)).toEqual(['hello']);
    expect(submitted('notes', form)).toEqual(['line one']);
    expect(submitted('agree', form)).toEqual(['on']);
    expect(submitted('newsletter', form)).toEqual(['on']);
    expect(submitted('shipping', form)).toEqual(['express']);
    expect(submitted('role', form)).toEqual(['admin']);
    expect(submitted('seats', form)).toEqual(['3']);
    expect(submitted('phone', form)).toEqual(['+4712345678']);
    expect(submitted('guests', form)).toEqual(['2']);
    expect(submitted('cutoff', form)).toEqual(['42']);
    expect(submitted('q', form)).toEqual(['callis']);
    expect(submitted('delivery', form)).toEqual(['post']);
    expect(submitted('extras', form).sort()).toEqual(['card', 'gift']);
    expect(submitted('slots', form).sort()).toEqual(['mon:11', 'mon:9']);
    // Nothing else: no stray unnamed or duplicate entries.
    expect(entries(form).map(([k]) => k)).not.toContain('');
  });

  it('leaves unchecked fields out, as a native form does', () => {
    const { container } = render(
      <form>
        <Checkbox id="agree" name="agree" />
        <Switch name="newsletter">Newsletter</Switch>
      </form>,
    );
    const form = container.querySelector('form') as HTMLFormElement;
    expect(submitted('agree', form)).toEqual([]);
    expect(submitted('newsletter', form)).toEqual([]);
  });

  it('PhoneInput submits the full international number once, not the national part', () => {
    const { container } = render(
      <form>
        <PhoneInput name="phone" defaultCode="+46" defaultValue="+4670123456" />
      </form>,
    );
    const form = container.querySelector('form') as HTMLFormElement;
    expect(submitted('phone', form)).toEqual(['+4670123456']);
    const visible = container.querySelector('input[type="tel"]') as HTMLInputElement;
    expect(visible.value).toBe('70123456');
    expect(visible.getAttribute('name')).toBeNull();
  });
});
