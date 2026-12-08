import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Chip } from '../Chip';
import { Tabs } from '../Tabs';

const meta = {
  title: 'Core/Tabs',
  component: Tabs,
  parameters: {
    layout: 'centered',
    controls: { hideNoControlsWarning: true },
    docs: {
      description: {
        component:
          'Accessible tabs built on react-aria-components. Provide one or more `<Tabs.Item title="…">…</Tabs.Item>` children.',
      },
    },
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Basic usage — one subject, three angles: the life of Marie Curie. */
export const Basic: Story = {
  args: {
    children: (
      <>
        <Tabs.Item id="life" title="Life">
          <p className="mb-2 font-semibold">Maria Skłodowska (1867–1934)</p>
          <p>
            Born in Warsaw, she moved to Paris to study at the Sorbonne — one of few universities
            then open to women — and worked from a shed-turned-lab with her husband Pierre.
          </p>
        </Tabs.Item>

        <Tabs.Item id="discoveries" title="Discoveries">
          <p className="mb-2 font-semibold">Polonium and radium, 1898</p>
          <p>
            Curie isolated two new elements and coined the term <em>radioactivity</em> for the
            radiation they emitted — showing it was a property of the atom itself, not a chemical
            reaction.
          </p>
        </Tabs.Item>

        <Tabs.Item id="legacy" title="Legacy">
          <p className="mb-2 font-semibold">Two Nobel Prizes, two sciences</p>
          <p>
            Physics (1903) and Chemistry (1911) — still the only person awarded Nobel Prizes in two
            different sciences. Her notebooks remain radioactive to this day.
          </p>
        </Tabs.Item>
      </>
    ),
  },
  render: (args) => (
    <div className="w-[720px] max-w-full">
      <Tabs {...args} />
    </div>
  ),
};

/**
 * Many tabs demonstrate horizontal scroll/overflow — a small gallery of
 * knowledge heroes, one contribution each.
 */
export const ManyTabsOverflow: Story = {
  args: {
    children: [
      { name: 'Hypatia', fact: 'Taught mathematics and astronomy in Alexandria around 400 CE.' },
      {
        name: 'Ibn al-Haytham',
        fact: 'Put optics on an experimental footing — an early scientific method.',
      },
      { name: 'Galileo', fact: 'Turned the telescope on Jupiter and found its moons.' },
      {
        name: 'Newton',
        fact: 'Unified falling apples and orbiting planets under one law of gravitation.',
      },
      {
        name: 'Euler',
        fact: 'Gave mathematics much of its modern notation, including e, i and f(x).',
      },
      { name: 'Darwin', fact: 'Explained the diversity of life through natural selection.' },
      { name: 'Maxwell', fact: 'Wrote four equations that made light an electromagnetic wave.' },
      { name: 'Curie', fact: 'Discovered polonium and radium; coined the word radioactivity.' },
      { name: 'Einstein', fact: 'Showed that time and space bend — and that E = mc².' },
      { name: 'Noether', fact: 'Proved every symmetry of nature hides a conservation law.' },
      { name: 'Turing', fact: 'Defined what a computer can compute — before computers existed.' },
      {
        name: 'Franklin',
        fact: 'Photographed the X-ray diffraction pattern that revealed the DNA helix.',
      },
    ].map(({ name, fact }) => (
      <Tabs.Item key={name} id={name.toLowerCase().replace(/\s+/g, '-')} title={name}>
        <p className="mb-2 font-semibold">{name}</p>
        <p>{fact}</p>
      </Tabs.Item>
    )),
  },
  render: (args) => (
    <div className="w-[720px] max-w-full">
      <Tabs {...args} />
    </div>
  ),
};

/**
 * Switching one record between representations — here Kepler's third law
 * as prose, JSON, and XML.
 */
export const Representations: Story = {
  args: {
    children: (
      <>
        <Tabs.Item id="view" title="View">
          <p className="mb-1 font-semibold">Kepler&apos;s third law (1619)</p>
          <p>
            The square of a planet&apos;s orbital period is proportional to the cube of its
            semi-major axis: <em>T² ∝ a³</em>. Published in <em>Harmonices Mundi</em>.
          </p>
        </Tabs.Item>
        <Tabs.Item id="json" title="JSON">
          <pre className="font-mono text-sm leading-relaxed">
            {`{
  "law": "Kepler's third law",
  "statement": "T² ∝ a³",
  "published": 1619,
  "source": "Harmonices Mundi"
}`}
          </pre>
        </Tabs.Item>
        <Tabs.Item id="xml" title="XML">
          <pre className="font-mono text-sm leading-relaxed">
            {`<law name="Kepler's third law" published="1619">
  <statement>T² ∝ a³</statement>
  <source>Harmonices Mundi</source>
</law>`}
          </pre>
        </Tabs.Item>
      </>
    ),
  },
  render: (args) => (
    <div className="w-[720px] max-w-full">
      <Tabs {...args} />
    </div>
  ),
};

/**
 * A single tab can be disabled — skipped by pointer and keyboard alike.
 * Newton's alchemical notebooks stayed private until auctioned in 1936.
 */
export const DisabledTab: Story = {
  args: {
    children: (
      <>
        <Tabs.Item id="principia" title="Principia (1687)">
          <p>Laws of motion and universal gravitation, in Latin and geometry.</p>
        </Tabs.Item>
        <Tabs.Item id="opticks" title="Opticks (1704)">
          <p>Light split by prisms — colour as a property of light itself.</p>
        </Tabs.Item>
        <Tabs.Item id="alchemy" title="Alchemical notebooks" isDisabled>
          <p>Kept private during his lifetime; sold at auction in 1936.</p>
        </Tabs.Item>
      </>
    ),
  },
  render: (args) => (
    <div className="w-[720px] max-w-full">
      <Tabs {...args} />
    </div>
  ),
};

/**
 * `size="sm"` is the compact bar for filtering what a panel shows — here the
 * activity feed of an event. Smaller text, tighter padding, less room above
 * the panel; the same underline and the same keyboard behaviour.
 */
export const Compact: Story = {
  args: {
    size: 'sm',
    children: (
      <>
        <Tabs.Item id="all" title="All">
          <p className="text-sm">Every registration, order and change, newest first.</p>
        </Tabs.Item>
        <Tabs.Item id="registrations" title="Registrations">
          <p className="text-sm">Ingrid Hansen registered for the autumn seminar.</p>
        </Tabs.Item>
        <Tabs.Item id="orders" title="Orders">
          <p className="text-sm">Order 1042 paid by invoice.</p>
        </Tabs.Item>
        <Tabs.Item id="changes" title="Changes">
          <p className="text-sm">Capacity raised from 50 to 60.</p>
        </Tabs.Item>
      </>
    ),
  },
  render: (args) => (
    <div className="w-[480px] max-w-full">
      <Tabs {...args} />
    </div>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole('tablist')).toHaveAttribute('data-size', 'sm');
    const orders = canvas.getByRole('tab', { name: 'Orders' });
    expect(orders).toHaveClass('text-sm');
    await userEvent.click(orders);
    expect(orders).toHaveAttribute('aria-selected', 'true');
    expect(canvas.getByText(/Order 1042/)).toBeVisible();
  },
};

/**
 * `title` takes any node, so a tab can carry a marker beside its label — a
 * count of what is inside, or a dot flagging a section that needs attention.
 * Two rules come with it: give the item an `id` (the title is otherwise what
 * keys it), and keep the meaning out of the colour — the dot is `aria-hidden`
 * and the tab spells it out in `aria-label`.
 */
export const TitleWithMarker: Story = {
  args: {
    children: (
      <>
        <Tabs.Item
          id="transcription"
          title={
            <>
              Transcription
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-error" />
            </>
          }
          aria-label="Transcription — needs attention"
        >
          <p>
            Three lines of the papyrus are unread. The scribe&apos;s hand changes halfway down the
            column.
          </p>
        </Tabs.Item>
        <Tabs.Item
          id="provenance"
          title={
            <>
              Provenance <Chip>4</Chip>
            </>
          }
        >
          <p>
            Four recorded owners between the Fayum and the reading room, the earliest a village
            archive.
          </p>
        </Tabs.Item>
        <Tabs.Item id="notes" title="Notes">
          <p>Nothing outstanding.</p>
        </Tabs.Item>
      </>
    ),
  },
  render: (args) => (
    <div className="w-[720px] max-w-full">
      <Tabs {...args} />
    </div>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);

    // The dot carries no accessible name of its own; the tab spells it out.
    const flagged = canvas.getByRole('tab', { name: 'Transcription — needs attention' });
    expect(flagged).toBeVisible();

    // A node title still selects and keys correctly.
    const counted = canvas.getByRole('tab', { name: /Provenance/ });
    await userEvent.click(counted);
    expect(counted).toHaveAttribute('aria-selected', 'true');
    expect(canvas.getByText(/Four recorded owners/)).toBeVisible();
  },
};
