import type { Meta, StoryFn, StoryObj } from '@storybook/react-vite';
import { Home } from '../../icons';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '.';
import type { ButtonProps } from './Button';

const meta: Meta<typeof Button> = {
  component: Button,
  tags: ['autodocs'],
  args: {
    variant: 'primary',
    disabled: false,
    loading: false,
    block: false,
    icon: false,
    children: 'Button',
    onClick: fn(),
  },
  argTypes: {
    variant: {
      control: { type: 'select' },
      options: ['primary', 'secondary', 'outline', 'light', 'text'],
    },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean' },
    block: { control: 'boolean' },
    icon: {
      control: 'boolean',
      description: 'Toggle to show a Home icon before the label',
    },
    children: { control: 'text' },
  },
};

export default meta;

type ButtonStory = StoryFn<ButtonProps & { icon: boolean }>;

const Template: ButtonStory = ({ icon, ...args }) => (
  <Button {...args} icon={icon ? <Home strokeWidth={1} /> : undefined} />
);

export const Playground = Template.bind({});

/**
 * Trigger pill — a flush leading avatar + name (e.g. a user/account menu
 * trigger). `Button.Avatar` sits concentric with the pill's rounded edge and
 * keeps the token-driven Button chrome, instead of a hand-copied class string.
 * Also shows the new `onPress` handler alongside the sizes.
 */
export const TriggerPill: StoryFn = () => (
  <div className="flex flex-wrap items-center gap-4">
    <Button variant="primary" size="sm" onPress={() => {}}>
      <Button.Avatar name="Hypatia" />
      <Button.Label>Hypatia</Button.Label>
    </Button>
    <Button variant="primary" onPress={() => {}}>
      <Button.Avatar name="Ada Lovelace" />
      <Button.Label>Ada Lovelace</Button.Label>
    </Button>
    {/* Long name truncates instead of blowing the pill out. */}
    <Button variant="secondary" size="lg" onPress={() => {}}>
      <Button.Avatar name="Gottfried Wilhelm Leibniz" />
      <Button.Label maxWidth="14ch">Gottfried Wilhelm Leibniz</Button.Label>
    </Button>
  </div>
);
TriggerPill.storyName = 'Trigger pill (Button.Avatar)';

export const Primary = Template.bind({});
Primary.args = {
  variant: 'primary',
  children: 'Primary',
};

export const Secondary = Template.bind({});
Secondary.args = {
  variant: 'secondary',
  children: 'Secondary',
};

export const Outline = Template.bind({});
Outline.args = {
  variant: 'outline',
  children: 'Outline',
};

export const Light = Template.bind({});
Light.args = {
  variant: 'light',
  children: 'Light',
};

export const TextButton = Template.bind({});
TextButton.args = {
  variant: 'text',
  children: 'Text',
};
// The text variant's hover is a translucent tint (`bg-primary-200/20`), not
// the solid step: it sits on any surface, dark ones included.
TextButton.play = async ({ canvasElement }) => {
  const button = within(canvasElement).getByRole('button', { name: 'Text' });
  // Set React Aria's hover state directly: a synthetic pointer hover is
  // not reliable in the test browser, and the styling is what is under test.
  button.setAttribute('data-hovered', 'true');
  // Read the colour once the background transition has settled.
  await waitFor(() => {
    expect(button.getAnimations()).toHaveLength(0);
    const background = getComputedStyle(button).backgroundColor;
    const alpha = Number(background.match(/\/\s*([\d.]+)\)$/)?.[1] ?? 1);
    expect(alpha).toBeCloseTo(0.2);
  });
};

export const AllCombinations = () => {
  const variants: ButtonProps['variant'][] = [
    'primary',
    'secondary',
    'outline',
    'light',
    'text',
  ];

  const states: { label: string; props: Partial<ButtonProps>; onSurfaceDark?: boolean }[] = [
    { label: 'Default', props: {} },
    { label: 'Disabled', props: { disabled: true } },
    { label: 'Loading', props: { loading: true } },
    { label: 'With Icon', props: { icon: <Home strokeWidth={1} /> } },
    {
      label: 'Icon + Loading',
      props: { icon: <Home strokeWidth={1} />, loading: true },
    },
    { label: 'On Dark Surface', props: {}, onSurfaceDark: true },
  ];

  return (
    <div className="space-y-6">
      {variants.map((variant) => (
        <div key={variant}>
          <h4 className="mb-2 font-semibold">{variant}</h4>
          <div className="flex flex-wrap gap-2">
            {states.map(({ label, props, onSurfaceDark }) => {
              const btn = (
                <Button
                  key={`${variant}-${label}`}
                  variant={variant}
                  {...props}
                >
                  {label}
                </Button>
              );

              if (onSurfaceDark) {
                return (
                  <div
                    key={`${variant}-${label}`}
                    className="surface-dark bg-black p-2 rounded"
                  >
                    {btn}
                  </div>
                );
              }

              return btn;
            })}
          </div>
        </div>
      ))}
    </div>
  );
};
AllCombinations.storyName = 'All Variants & States';


// Tests
// Module‑scoped spies so play() can see them
let enabledSpy: ReturnType<typeof fn>;
let disabledSpy: ReturnType<typeof fn>;
let loadingSpy: ReturnType<typeof fn>;

export const ButtonTest: StoryObj<typeof Button> = {
  // Custom render that sets up three buttons
  render: () => {
    enabledSpy  = fn();
    disabledSpy = fn();
    loadingSpy  = fn();

    return (
      <div className="flex flex-col gap-2">
        <Button variant="primary" onPress={enabledSpy}>
          Default
        </Button>
        <Button variant="primary" isDisabled onPress={disabledSpy}>
          Disabled
        </Button>
        <Button variant="primary" loading onPress={loadingSpy}>
          Loading
        </Button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const btnDefault  = canvas.getByRole('button', { name: 'Default' });
    const btnDisabled = canvas.getByRole('button', { name: 'Disabled' });
    const btnLoading  = canvas.getByRole('button', { name: 'Loading' });

    // 1) Default button calls its spy
    await userEvent.click(btnDefault);
    await expect(enabledSpy).toHaveBeenCalled();

    // 2) Disabled button does *not* call its spy
    await userEvent.click(btnDisabled);
    await expect(disabledSpy).not.toHaveBeenCalled();

    // 3) Loading button does *not* call its spy
    await userEvent.click(btnLoading);
    await expect(loadingSpy).not.toHaveBeenCalled();
  },
};

// The deprecated `onClick` / `disabled` props still work until 3.0. This test
// keeps them covered; delete it together with the props.
let legacyEnabledSpy: ReturnType<typeof fn>;
let legacyDisabledSpy: ReturnType<typeof fn>;

export const DeprecatedPropsTest: StoryObj<typeof Button> = {
  name: 'Deprecated props (onClick, disabled)',
  render: () => {
    legacyEnabledSpy  = fn();
    legacyDisabledSpy = fn();

    return (
      <div className="flex flex-col gap-2">
        <Button variant="primary" onClick={legacyEnabledSpy}>
          Legacy default
        </Button>
        <Button variant="primary" disabled onClick={legacyDisabledSpy}>
          Legacy disabled
        </Button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Legacy default' }));
    await expect(legacyEnabledSpy).toHaveBeenCalled();

    await userEvent.click(canvas.getByRole('button', { name: 'Legacy disabled' }));
    await expect(legacyDisabledSpy).not.toHaveBeenCalled();
  },
};

/**
 * A utility in `className` overrides the button's defaults: Button.css sits
 * in the `components` cascade layer, below Tailwind's `utilities`. Here
 * `shadow-md` replaces the resting `--button-shadow`.
 */
export const ClassNameOverridesDefaults: StoryObj<typeof Button> = {
  render: () => (
    <div className="flex items-center gap-4">
      <Button className="shadow-md">Raised</Button>
      <div data-testid="reference" className="hidden shadow-md" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Raised' });
    const reference = canvas.getByTestId('reference');
    await expect(getComputedStyle(reference).boxShadow).not.toBe('none');
    await expect(getComputedStyle(button).boxShadow).toBe(getComputedStyle(reference).boxShadow);
  },
};
