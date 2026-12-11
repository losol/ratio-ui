import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { ProgressRing } from './ProgressRing';

const meta: Meta<typeof ProgressRing> = {
  title: 'Visuals/ProgressRing',
  component: ProgressRing,
  parameters: { layout: 'centered' },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100 } },
    max: { control: 'number' },
    color: { control: 'color' },
    size: { control: 'number' },
    strokeWidth: { control: 'number' },
  },
};

export default meta;
type Story = StoryObj<typeof ProgressRing>;

export const Default: Story = {
  args: {
    value: 72,
    max: 100,
    size: 120,
    strokeWidth: 8,
  },
  render: (args) => (
    <ProgressRing {...args}>
      <span className="text-2xl font-bold">{args.value}</span>
      <span className="text-xs text-(--text-muted)">of {args.max}</span>
    </ProgressRing>
  ),
};

/**
 * `color` also takes any raw CSS colour, passed through unchanged. Prefer a
 * semantic name (`primary`, `success`, …), which follows the theme; a raw
 * value is for a colour outside the design system, such as external branding.
 */
export const CustomScore: Story = {
  args: {
    value: 50.4,
    max: 70,
    color: '#188097',
    size: 100,
    strokeWidth: 7,
  },
  render: (args) => (
    <ProgressRing {...args}>
      <span className="text-xl font-bold">{args.value}</span>
      <span className="text-xs text-(--text-muted)">of {args.max}</span>
    </ProgressRing>
  ),
};

export const Small: Story = {
  args: {
    value: 85,
    max: 100,
    color: 'success',
    size: 64,
    strokeWidth: 5,
  },
  render: (args) => (
    <ProgressRing {...args}>
      <span className="text-sm font-bold">{args.value}%</span>
    </ProgressRing>
  ),
};

export const ZeroValue: Story = {
  args: {
    value: 0,
    max: 100,
    size: 120,
    strokeWidth: 8,
  },
  render: (args) => (
    <ProgressRing {...args}>
      <span className="text-2xl font-bold text-(--text-muted)">0</span>
    </ProgressRing>
  ),
};

export const Full: Story = {
  args: {
    value: 100,
    max: 100,
    color: 'success',
    size: 120,
    strokeWidth: 8,
  },
  render: (args) => (
    <ProgressRing {...args}>
      <span className="text-2xl font-bold">100%</span>
    </ProgressRing>
  ),
};

// One colour per category, all from the theme: the primary and accent
// tokens, and two of the status names.
const scoreData = [
  { label: 'Wellbeing', value: 52, max: 70, color: 'var(--primary)' },
  { label: 'Activity', value: 11.5, max: 22.5, color: 'var(--accent)' },
  { label: 'Social', value: 8, max: 24, color: 'info' },
  { label: 'Purpose', value: 15, max: 25, color: 'success' },
];

export const ScoreCard: Story = {
  render: () => (
    <div className="rounded-xl bg-card p-8 shadow">
      <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
        {scoreData.map(({ label, value, max, color }) => (
          <div key={label} className="flex flex-col items-center gap-3">
            <ProgressRing
              value={value}
              max={max}
              color={color}
              size={130}
              strokeWidth={9}
              aria-label={label}
            >
              <span className="text-2xl font-bold">{value}</span>
              <span className="text-xs text-(--text-muted)">of {max}</span>
            </ProgressRing>
            <span className="text-sm font-medium text-(--text-muted)">{label}</span>
          </div>
        ))}
      </div>
    </div>
  ),
};

const LEVELS = [
  { label: 'Module 1', value: 35 },
  { label: 'Module 2', value: 65 },
  { label: 'Module 3', value: 90 },
];

/**
 * The fill changes colour as the value climbs: the threshold with the
 * highest `from` at or below the current fraction sets it, and `color` is
 * what shows below them all.
 */
export const Thresholds: Story = {
  render: () => (
    <div className="flex flex-wrap gap-8">
      {LEVELS.map(({ label, value }) => (
        <div key={label} className="flex flex-col items-center gap-3">
          <ProgressRing
            value={value}
            color="error"
            thresholds={[
              { from: 0.5, color: 'warning' },
              { from: 0.8, color: 'success' },
            ]}
            aria-label={label}
          >
            <span className="text-2xl font-bold">{value} %</span>
          </ProgressRing>
          <span className="text-sm font-medium text-(--text-muted)">{label}</span>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const fill = (name: string) =>
      canvas.getByRole('meter', { name }).querySelector('.ratio-progress-ring-fill');
    await expect(fill('Module 1')).toHaveAttribute('stroke', 'var(--color-error)');
    await expect(fill('Module 2')).toHaveAttribute('stroke', 'var(--color-warning)');
    await expect(fill('Module 3')).toHaveAttribute('stroke', 'var(--color-success)');
  },
};

const RESULTS = [
  { label: 'First try', value: 3, verdict: 'Not passed' },
  { label: 'Second try', value: 4, verdict: 'Passed' },
];

/**
 * A score against a pass mark. One threshold does both jobs: `mark` draws
 * the tick at 80 %, and `color` turns the fill green once the score reaches
 * it. The verdict is in the ring and in `valueText`, so it does not rest on
 * the colour.
 */
export const PassMark: Story = {
  render: () => (
    <div className="flex flex-wrap gap-8">
      {RESULTS.map(({ label, value, verdict }) => (
        <div key={label} className="flex flex-col items-center gap-3">
          <ProgressRing
            value={value}
            max={5}
            color="neutral"
            thresholds={[{ from: 0.8, color: 'success', mark: true }]}
            size={140}
            strokeWidth={10}
            aria-label={label}
            valueText={`${value} of 5 correct, ${verdict.toLowerCase()}`}
          >
            <span className="text-2xl font-bold">{value} of 5</span>
            <span className="text-xs text-(--text-muted)">{verdict}</span>
          </ProgressRing>
          <span className="text-sm font-medium text-(--text-muted)">{label}</span>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByRole('meter', { name: 'First try' });
    const second = canvas.getByRole('meter', { name: 'Second try' });

    await expect(first).toHaveAttribute('aria-valuetext', '3 of 5 correct, not passed');
    await expect(second).toHaveAttribute('aria-valuetext', '4 of 5 correct, passed');

    // The mark is drawn whether or not the score has reached it.
    await expect(first.querySelector('[data-threshold-mark="0.8"]')).not.toBeNull();
    await expect(second.querySelector('[data-threshold-mark="0.8"]')).not.toBeNull();

    await expect(first.querySelector('.ratio-progress-ring-fill')).toHaveAttribute(
      'stroke',
      'var(--text-subtle)',
    );
    await expect(second.querySelector('.ratio-progress-ring-fill')).toHaveAttribute(
      'stroke',
      'var(--color-success)',
    );
  },
};
