# @eventuras/ratio-ui

## 2.46.0

### Minor Changes

- f823ec5: `CartLineItem` passes HTML attributes (`id`, `className`, `data-testid`, `aria-*`) and `ref` to its root `<div>`. `testIdPrefix` is deprecated: pass `data-testid` to the line item instead. A custom `QuantityField` now also receives `data-testid`; its `testId` is deprecated and still passed until 3.0.
- aea35c5: New `ErrorSummary` in `@eventuras/ratio-ui/forms`: the list of a form's errors, shown above the form after a failed submit. Compose it from `ErrorSummary.Title`, an optional `ErrorSummary.Description` and one `ErrorSummary.Item` per error, with `href` pointing at the field. It takes focus when it appears, each link focuses its field, and it renders nothing without items. It is a server component; only the focus behaviour ships JavaScript. `Panel.Title` takes an `id`.
- 4a61658: `TextField`, `PhoneInput`, `Select` and `Checkbox` take `errorMessage` and `isInvalid`, as `NumberField` already does, so you report errors the same way on every field: `errorMessage={state.errors?.email}` with React 19's `useActionState`, or `errorMessage={formState.errors.email?.message}` with react-hook-form. A message implies `isInvalid`; `isInvalid` alone marks the field invalid without text. `Checkbox` and `TextField` still render on the server.
  
  The `errors` map on `TextField` and `PhoneInput` is deprecated and still works until 3.0; `errorMessage` wins when both are passed.
- fc754f6: Every form field now submits its value with a plain `<form>`, so `<form action={fn}>`, `useActionState` and server actions work without a form library. Give a field a `name` and start it from `defaultValue`; the new "Native form submission" section of the forms README lists what each field submits.
  
  - `Counter`, `Knob` and `ToggleGrid` take `name`. `Counter` and `Knob` submit their number; `ToggleGrid` submits one entry per cell that is on, each the `row:column` key (`formData.getAll(name)`).
  - `PhoneInput` takes `defaultValue`, the full international number to start from. **`PhoneInput` now submits a different value than before:** under `name` the form gets the full international number (`+4712345678`), where it used to get only the national digits (`12345678`) from the visible input. The visible input no longer has a `name` (its `id` and label are unchanged), so if your server action pasted the country code on itself, read `name` as the whole number instead.
  - `SearchField`'s `defaultValue` was ignored, so an uncontrolled field started empty. It now starts from it.
- 7c95a61: `ProductCard` takes its button text from `labels.addToCart`; `buttonText` still works but is deprecated and goes in 3.0. When both are passed, `labels.addToCart` wins. `AlertDialog` takes `labels.confirm`, a function of the phrase, to translate the accessible name of the type-to-confirm input. Both fall back to English.
- 4ea3c3e: `Select` and `SearchField` now declare every prop themselves instead of inheriting React Aria's, so a React Aria release can no longer change their API. Nothing is removed: the props they accept are the same. The React Aria props they do not support are deprecated and go in 3.0: `selectionMode`, `shouldCloseOnSelect`, `disabledKeys` (use `disabled` on the option), `allowsEmptyCollection`, `validate`, `validationBehavior`, `excludeFromTabOrder`, `slot` and `render`, and `type` on `SearchField`.
- a51ac2e: New `SmsField` (beta) in `@eventuras/ratio-ui/forms` and `@eventuras/ratio-ui/forms/SmsField`: a labelled textarea with a live count of characters and SMS messages, and a warning once the text needs more than `maxSegments`. The counter text comes from `labels` (`count`, `segments`, `overLimit`), so it translates. The counter describes the field, and a polite live region announces the number of messages when it changes. Takes `errorMessage` and `isInvalid` like the other fields, and submits its text under `name`.
- 2c25fd8: `SplitButton` takes `onPress` and `isDisabled`, as `Button` does, and its actions take `onAction`. `Menu.Button` takes `onAction`, the name React Aria gives a menu item's handler. The old `onClick` and `disabled` still work and are deprecated until 3.0; when both are given, the new name wins (on `SplitButton`'s primary half both handlers run). `SplitButton`'s primary half is now a React Aria button, so `onPress` fires once for mouse, touch, keyboard and screen readers.
- 0913ea4: `Section`, `Container` and `Navbar` take `surface="dark"`, as `Hero` and `Footer` already do: a dark token scope with a deep `--color-primary-950` fill. A background of your own replaces the fill and keeps the scope: a `bg-*` class in `className`, `color`, or on `Navbar` `bgColor`, `glass` or `elevated`.
  
  `dark` on `Section`, `Container`, `Navbar` and `Hero` is deprecated and still works as before, as a dark scope with no fill. If you pass `dark` together with a background of your own, switch to `surface="dark"` and nothing changes. With no background of your own, use `className="surface-dark"` for the scope alone. The types `SectionSurface`, `ContainerSurface` and `NavbarSurface` are exported, and `Container` now exports `ContainerProps`.
- 813ea74: `Announcement`, `Avatar`, `ButtonGroup`, `Card`, `CopyButton`, `DescriptionList` (and its `Item`, `Term`, `Definition` and `Description`), `EmptyState`, `Flowchart`, `Heading`, `Lead`, `Menu` (`Menu.Trigger`, `Menu.Link`, `Menu.Button`, `Menu.Option`), `ProductCard`, `RowTable`, `SaveStatus`, `SplitButton`, `Strip`, `Tabs`, `Text`, `Timeline` (and its `Group` and `Item`), `ToggleButtonGroup` and `ValueTile` pass HTML attributes (`id`, `data-*`, `aria-*`, event handlers) through to their root element. `testId` is deprecated on all of them in favour of `data-testid`, still works, and goes in 3.0. `ProductCard` now merges a `className` you pass with its own classes instead of ignoring it.
- c160355: `ToggleGrid`, `Switch`, `Knob`, `Form`, `FileUpload`, `Select`, `NumberField`, `Counter`, `PhoneInput`, `Patchbay`, `AsideLayout`, `Sidebar`, `Dialog`, `AlertDialog`, `Section`, `Container`, `Story`, `StoryHeader`, `StoryBody`, `StoryFooter`, `ChatPrompt`, `ChatMessageCard`, `Shelf`, `Surface` and `Meter` pass HTML attributes (`id`, `data-*`, `aria-*`, event handlers) through to their root element, and their props types now say so. `PhoneInput` passes them to the phone number input, where its `id` already goes; `Select` takes React Aria's `Select` props, and its `id` lands on the trigger button.
  
  `testId` is deprecated on these components in favour of `data-testid`. It still works, on the element it always did, and goes in 3.0. The upgrade guide lists the components where `data-testid` lands on another element than `testId` did.
- e139e3b: `Link`, `ChatLog` and `Console.Entry` now pass HTML attributes (`id`, `data-*`, `aria-*`, event handlers) through to their root element. `Button`, `ActionButton`, `SkipLink`, `Console`, `Checkbox` and `TextField` already did, and `SearchField` passes `data-*` on to its root. Pass `data-testid` instead of `testId`: `testId` is deprecated on all of them, still works, and goes in 3.0. It lands on the same element as before.

### Patch Changes

- 84bb7f4: `Button`, `ActionButton`, `Link`, `SkipLink`, `SearchField`, `Checkbox`, `Chat.Log` and `Console.Body` take `ref` as a regular prop instead of through `forwardRef`, as React 19 allows; so do `Link` in `ratio-ui-next` and `ChatLog` in `ratio-ui-native`. Nothing changes for callers: the ref still reaches the same element, and `ComponentRef` and `ComponentProps<…>['ref']` give the same types.
- Updated dependencies [a51ac2e]
  - @eventuras/ratio-ui-core@0.12.0

## 2.45.0

### Minor Changes

- c156bc2: `Dialog` takes `size="full"`: the panel fills the screen less the overlay's gutter (`p-4`), in width and in height, instead of stopping at `xl`'s 896 px and 84 % of the screen height. Use it for a picture, a map or a wide table: `Dialog.Content` gets a definite height to fit them into, and scrolls as before when its content is larger. The header, the close button, focus, Escape and the backdrop work as in the other sizes, and the other sizes are unchanged.
  
  `AlertDialog` does not take `full`: its `size` is now typed as `'sm' | 'md' | 'lg' | 'xl'`, since an alert never needs the whole screen.
- 9beb922: `Image` takes `expandable`, so a reader can open a picture as large as the screen allows. It suits a picture too fine to read in the text column, such as an ECG strip or an X-ray. The picture becomes a button named after its `alt` text, with an "Enlarge image" hint. Pressing it opens the file in a full-size `Dialog`, fitted to the screen, with a toggle to the file's actual size, which pans both ways. A link opens the file in a new tab.
  
  ```tsx
  <Image src={url} alt="ECG, lead II" width={720} height={180} expandable />
  <Image src={thumb} alt="Chest X-ray" expandable={{ src: original, width: 3000, height: 2400, showOriginalLink: false }} />
  ```
  
  `labels` translates the built-in text (`expand`, `close`, `openOriginal`, `actualSize`, `fitToScreen`). A caption stays outside the button.
  
  `Image` still renders in a server component, and the thumbnail still goes through the renderer, so `@eventuras/ratio-ui-next`'s `Image` takes the prop as it is. The full-size view is a plain `<img>` with the file itself. Without `expandable` the markup is unchanged. The dialog's code downloads only when a reader is about to open a picture; a page that only imports `Image` gets about 2 kB (gzip) of client code for the button.
- 1645f7c: `Image` takes `srcDark`: a version of the picture for a dark theme, such as a diagram drawn with light lines. It replaces `src` while the theme is dark, in CSS with no JavaScript, and follows ratio-ui's dark themes rather than the operating system alone. A lazy picture fetches only the version shown. The expanded view of an `expandable` picture swaps the same way, and `expandable.srcDark` goes with a larger `expandable.src`.
  
  ```tsx
  <Image src="/flow.svg" srcDark="/flow-dark.svg" alt="From symptom to diagnosis" width={660} height={150} expandable />
  ```
- 515d357: `Image` takes `surface`. `surface="light"` puts a light neutral behind the picture in every theme, so a transparent picture with dark lines, such as an ECG strip or a diagram, stays readable in a dark theme. It is the same `--image-stage-bg` the expanded view uses, so a theme can adjust both at once. The default, `transparent`, renders as before.
  
  ```tsx
  <Image src="/ecg.png" alt="ECG, lead II" width={720} height={180} surface="light" expandable />
  ```

### Patch Changes

- a68ade3: A status icon in `Panel.Header` (and so in `Callout`) takes the status text colour, the colour of a filled panel's text, instead of the solid colour of the stripe. The yellow warning icon was under 3:1 against a light page, and the green success icon under 3:1 on a filled panel in tabula's dark theme; every status icon is now at least 4.9:1 in all the built-in themes. A `neutral` panel keeps its grey icon. The colour is the new `--panel-icon` variable, which a class on the panel can set.

## 2.44.0

### Minor Changes

- 5107f9c: `Callout` (beta) is a new component in `@eventuras/ratio-ui/core/Callout`: a few lines set apart from the text around them, with a coloured edge, an icon and a label. Its `type` is one of GitHub's five alert types (`note`, `tip`, `important`, `warning`, `caution`) and picks the colour, the icon and the title.
  
  ```tsx
  <Callout type="tip">Arrow keys move between the answers.</Callout>
  <Callout type="note">
    <Callout.Title as="h3">Remember</Callout.Title>
    A mean is pulled by its extremes; a median is not.
  </Callout>
  ```
  
  The title is the type's label, and `labels` translates the five (each falls back to English). A `Callout.Title` among the children replaces it with one of your own, which can hold a link or a badge, and its `as` makes it a heading. `icon` replaces the icon, and `size` and the spacing props are `Panel`'s.
  
  It is `Panel` with the choices made (a flush edge, a transparent surface, no live-region role), and it is a Server Component. For a footer with actions, a disclosure or a filled surface, compose `Panel` itself.
- ab6f0ab: `ChoiceGroup` (beta) is a new form field in `@eventuras/ratio-ui/forms`: a question answered by picking tiles, one of them (`selectionMode="single"`, radios) or any number (`"multiple"`, checkboxes). It is built on React Aria's `RadioGroup` and `CheckboxGroup`, so it has their keyboard handling and takes `name`, `value`, `onChange`, `isRequired`, `isInvalid` and `isReadOnly`.
  
  You put it together from parts. The group takes `ChoiceGroup.Label`, `ChoiceGroup.Description`, `ChoiceGroup.ErrorMessage` and the items, and is a grid, so `className="sm:grid-cols-2"` sets its columns. An item takes `ChoiceGroup.Indicator`, `ChoiceGroup.ItemLabel`, `ChoiceGroup.ItemDescription`, `ChoiceGroup.ItemMeta` (a price, a count) and `ChoiceGroup.ItemStatus`, or any other content. `ItemLabel` names the item, and the other parts are read as its description.
  
  A picked item keeps the reading colour for its text. Its frame and indicator take the primary, and a tone of the primary lies under it: the new `--choice-selected-bg` token, which a theme can set (tabula makes it deeper). The frame and corner are the `--choice-*` tokens that `RadioGroup` and `ToggleButton` tiles use.
  
  An item's `status` (`info`, `success`, `warning`, `error`) is a verdict that shows whether the item is picked or not. It frames the item in the status colour, and a picked item takes the status tone and a filled indicator. With `isReadOnly` that draws a reviewed answer: right, wrong, and the one that was missed. It also draws the leading option of a poll or a time slot that is nearly full. Say the status in words in `ChoiceGroup.ItemStatus`.
  
  ```tsx
  <ChoiceGroup name="delivery" defaultValue="post">
    <ChoiceGroup.Label>Delivery</ChoiceGroup.Label>
    <ChoiceGroup.Item value="post">
      <ChoiceGroup.Indicator />
      <ChoiceGroup.ItemLabel>By post</ChoiceGroup.ItemLabel>
      <ChoiceGroup.ItemDescription>3 to 5 working days</ChoiceGroup.ItemDescription>
      <ChoiceGroup.ItemMeta>59 kr</ChoiceGroup.ItemMeta>
    </ChoiceGroup.Item>
    <ChoiceGroup.Item value="pickup">
      <ChoiceGroup.Indicator />
      <ChoiceGroup.ItemLabel>Pick up</ChoiceGroup.ItemLabel>
      <ChoiceGroup.ItemMeta>Free</ChoiceGroup.ItemMeta>
    </ChoiceGroup.Item>
  </ChoiceGroup>
  ```
  
  `RadioGroup` and `ToggleButtonGroup` are unchanged.
- 5fa70c8: `shake` is a new effect in `@eventuras/ratio-ui/fx` (beta): the element it is played on goes side to side, less each time, and comes to rest, as a head says no.
  
  ```tsx
  import { play, shake } from '@eventuras/ratio-ui/fx';
  
  play(shake, { origin: field });
  play(shake, { origin: field, distance: 10, turns: 2 });
  ```
  
  It takes `distance` (px to each side, 6 by default, at most 16) and `turns` (3 by default, at most 5). It draws nothing, so it makes no canvas, and it needs an element as `origin`. Like every effect it follows the motion rules: under `prefers-reduced-motion` the element gets the still ring instead, and inside `data-motion="none"` nothing happens.
  
  A shake tells a reader who sees it move, and no one else. Say it in words too: an error message, `isInvalid` on the field, a live region.
  
  In the model, `@eventuras/ratio-ui-core/fx` gains the effect kind `FxNudge` and its `FxNudgePlan`, and `FxEffect` now includes it. A renderer of your own that switches on `effect.kind` needs a branch for `'nudge'`.
- 9f551c8: `Panel` and `Callout` pass other HTML attributes to their root element, so `id`, `data-*`, `aria-*` and event handlers reach the DOM, and both take a `ref`. For `Panel` the root is the `<section>` (or `as`), the `<a>` with `href`, or the `<details>` when `collapsible`.
  
  `Panel`'s `testId` is deprecated: pass `data-testid`. It still works until the next major.
- 0cf2a31: `ProgressRing` takes its accessible name through the native `aria-label`, or `aria-labelledby` to point at a visible element that names it, as `Meter` does. The `label` prop still works but is deprecated and will be removed in 3.0; replace it with `aria-label`:
  
  ```diff
  - <ProgressRing value={4} max={5} label="Result" />
  + <ProgressRing value={4} max={5} aria-label="Result" />
  ```
  
  `aria-labelledby` wins over `aria-label`, and `aria-label` over `label`. With none of them the ring is still named "{value} of {max}". `ProgressBar` is unchanged: its `label` is visible text.
- 1401b8e: `ProgressRing` takes `thresholds` and `valueText` (both beta), so it can show a score against a pass mark.
  
  A threshold is a point on the ring, given as a fraction of `max`. With a `color` it recolours the fill once the value reaches it; the threshold with the highest `from` at or below the current fraction wins, as on `Meter`. With `mark` it draws a tick across the ring there, whether or not the value has reached it. One threshold can do both:
  
  ```tsx
  <ProgressRing
    value={4}
    max={5}
    color="neutral"
    thresholds={[{ from: 0.8, color: 'success', mark: true }]}
    label="Result"
    valueText="4 of 5 correct, passed"
  >
    <span className="text-2xl font-bold">4 of 5</span>
    <span className="text-xs text-(--text-muted)">Passed</span>
  </ProgressRing>
  ```
  
  `valueText` is what a screen reader says instead of the bare number (`aria-valuetext`). Colour alone tells some readers nothing, so say the outcome there and in the ring's content.
  
  A ring with a mark is drawn 3px smaller in radius, so the tick can reach past both of its edges. Rings without `thresholds` are unchanged. The `ProgressRingProps`, `ProgressRingThreshold` and `ProgressColor` types are now exported from `@eventuras/ratio-ui/visuals/Progress`.
- 9fe047e: A `Stamp` can land, and it keeps its slant while it does.
  
  - **`animate-land`** is a new animation utility: the element comes down from large and faint, past its size and back, with a small twist. It runs once, and it stands still under `prefers-reduced-motion` without `motion-reduce:animate-none`. Put it on a stamp that appears: `<Stamp tone="success" className="animate-land">Passed</Stamp>`.
  - **The slant is now the CSS `rotate` property**, not a `transform`. An animation or a utility that sets `transform` (`animate-pop`, `animate-land`, one of your own) used to replace the slant while it ran, so the stamp straightened and snapped back. Now it adds to it.
  
  If you cancelled or changed a stamp's slant by overriding `transform` on it, use the `tilt` prop, the `--stamp-tilt` token or the `rotate` property instead. A Tailwind `rotate-*` utility on a stamp now sets its slant, where it used to add to it.

### Patch Changes

- d9c01c4: `ProgressBar` and `ProgressRing` respect reduced motion. When the reader's system asks for it (`prefers-reduced-motion: reduce`), the fill no longer animates in on mount and no longer slides when the value changes: it shows the value at once, as `Meter` already did. The transitions moved from an inline `style` into the component CSS (`.ratio-progress-bar-fill`, `.ratio-progress-ring-fill`), with the same durations and easing.
- 0a43016: `ProgressRing` and `ProgressBar` take their colours from the theme. The named colours now resolve to the tokens themes set: `primary` to `--primary`, `success`, `warning`, `error` and `info` to `--color-success` and its siblings, and `neutral` to `--text-subtle`, as `Meter`'s tones do. The tracks use `--border-1` instead of a fixed light grey, so they no longer show near white in a dark theme.
  
  Named colours and the tracks therefore change shade, in every theme, to match the rest of the theme. A raw CSS value passed as `color` (`#188097`, `var(--my-colour)`) is passed through unchanged.
- Updated dependencies [5fa70c8]
  - @eventuras/ratio-ui-core@0.11.0

## 2.43.0

### Minor Changes

- 5eff24a: `Select`: `value`, `defaultValue` and `onChange` are the current props again, and `selectedKey`, `defaultSelectedKey` and `onSelectionChange` are now the deprecated ones.
  
  React Aria has deprecated `selectedKey`, `defaultSelectedKey` and `onSelectionChange` on its `Select` in favour of `value`, `defaultValue` and `onChange`. ratio-ui had gone the other way, and the 3.0 upgrade guide told you to move to the names React Aria is retiring. `Select` now follows React Aria: `value` (a `string`, or `null` for no selection), `defaultValue` and `onChange(value: string | null)`, passed straight to React Aria's current props.
  
  Nothing stops working. `selectedKey`, `defaultSelectedKey` and `onSelectionChange` behave as before, with a deprecation warning in your editor. If you pass both forms, `selectedKey` wins over `value` and `defaultSelectedKey` over `defaultValue`, as in earlier 2.x releases, and both `onChange` and `onSelectionChange` fire. If you never moved off `value` and `defaultValue`, they are no longer deprecated; use `onChange` for the handler.
  
  `PhoneInput`'s country picker uses React Aria's current `ComboBox` props too. Its own props do not change; the one difference is that picking the country that is already selected no longer calls `onChange` a second time with the same number.
  
  The 3.0 upgrade guide also names the chat components by their exports (`ChatLog`, `ChatUsers`, `ChatMessageCard`), names `Navbar.Toggle` (not `Navbar`) as the component with the deprecated `ariaLabel`, and `Menu.ThemeToggle` for `lightLabel` and `darkLabel`.
  
  `Select`'s list is now at least as wide as its trigger. The width class was written in Tailwind 3 syntax and produced no valid CSS, so the list shrank to its longest option (124px under a 280px trigger in the basic example).

### Patch Changes

- 41f1fab: Fix colour contrast and keyboard access found by the accessibility checks.
  
  - **Status colours.** `--success-solid`, `--info-solid` and `--error-solid` are a step darker (`#03834d`, `#297a9b`, `#ce3d3e`), so their on-solid text reaches 4.5:1 (it was 3.4, 4.3 and 4.2:1). Same hues; every theme that inherits them follows, and the Bureau and Tabula theme objects in `@eventuras/ratio-ui-core` carry the new values. Fills (Meter, Timeline, chart series, the LiveIndicator dot) still clear 3:1 on every theme's surfaces.
  - **`Badge`** filled status badges use the status's on-solid text instead of white, so a warning badge is dark text on amber. With `definition`, the badge renders a `<dl>` around its `<dt>`/`<dd>` instead of a `<span>`, which was invalid markup.
  - **`Button variant="danger"`** darkens on hover instead of fading to 90% opacity, which let the page through and took the label under 4.5:1.
  - **`Console`**: the `light` and `dark` themes now set `surface-light` / `surface-dark` on the root, so the shared tokens they read (status text, `LiveIndicator`, chips) follow the console's scheme rather than the page's. A light console on a dark page no longer shows pale green "Live" on a light chip. Severity chips use the `--*-text` tokens, the light theme's `--c-subtle` is `--color-neutral-600` (was 500, 4.2:1), and the milliseconds of a timestamp are no longer faded to 60% opacity.
  - **`CodeBlock`**: `--code-gutter` and `--code-muted` reach 4.5:1 in light and dark, on the body, the header and the annotation tints. The scrollable code area takes keyboard focus (`tabIndex={0}`, `role="group"`, named by the new `labels.code`, default "Code"), and the collapse toggle has a name when its row shows no text (a `languageSelector` and no `filename`; new `labels.toggleCollapse`, default "Toggle code").
  - **`Table`**: the horizontal scroll wrapper takes keyboard focus, so a wide table can be scrolled without a mouse. Every table is now one tab stop.
  - **`@eventuras/ratio-ui-shiki`**: with the default themes, github-dark's comment grey (`#6a737d`, 3.8:1 on the dark code surface) renders as `#78818b`, and github-light's orange (`#e36209`, 3.5:1 on white) as `#ca4b00`. Other themes are untouched. Precomputed tokens pick this up when you regenerate them.
- 79ae12e: Accessibility fixes from a code review. Screen readers now announce these components correctly, and keyboard focus is visible in Windows High Contrast:
  
  - `SplitButton`: the chevron button that opens the menu is named "More actions". Set your own text with the new optional `labels.more`.
  - `RadioGroup`: the group is a `radiogroup` named by `label`. With `error`, it is `aria-invalid` and the error message describes it. Each radio is named by its option label only, and the option's `description` and `price` describe it.
  - `Checkbox`: a direct `Checkbox.Description` child now describes the checkbox through `aria-describedby`, together with any `aria-describedby` you pass.
  - `ProgressBar`: the visible `label` names the progress bar. Without a label, name it with the new optional `aria-label`.
  - `Switch`: the `description` describes the switch and is no longer part of its accessible name.
  - `PageOverlay`: no longer sets `aria-modal`, because it does not move or hold focus. Name it with the new optional `aria-labelledby` or `aria-label`. `SessionWarning` names its overlay by its title.
  - `Counter`: at `minValue` or `maxValue` the − or + button is `aria-disabled` and ignores presses. It keeps keyboard focus instead of dropping it to the page. A disabled `Counter` (`isDisabled`) still disables both buttons.
  - Focus rings: components no longer use `outline-none` alone. Focused elements use Tailwind's `outline-hidden`, so a focus outline still shows in forced-colors mode, where the box-shadow ring is dropped. Nothing changes in normal colour mode.
- ffe0b52: Accent-coloured text now uses `--accent-text`, so it reads in light themes too. `Heading.Eyebrow tone="accent"`, the `Teaser` eyebrow, the eyebrow in `Dialog` and `Drawer` headers, the role pill in `Menu`'s header, the italic accent in a display `Hero` title and a display `Footer` wordmark, and the `Footer` tag drew their text in `--accent`. That fill colour is too light for text on Bureau's and Tabula's light paper, where it fell well under 4.5:1. The footer tag's ink leans a little further toward the text colour, because it sits on a tint. In a `Hero` or `Footer` with `surface="primary|secondary|accent"`, accent text follows the band's own colours as before.
- 3320706: `Text color="secondary"` is now readable inside a coloured `Hero` (`surface="primary|accent"`) or a coloured `Footer` (`surface="primary|secondary|accent"`). The bands set `--secondary-text` to their own muted ink. Before, secondary text kept the page's colour, which was tuned for the page surface and fell under 4.5:1 on the band.
- 42a155b: Bureau light: `--text-subtle` (`textSubtle` in the theme data) is one step darker, `#6a634f` instead of `#6b6450`. Small subtle text on Bureau's paper background now meets WCAG AA (4.54:1, was 4.47:1). The hue is unchanged and the difference is not visible; on cards the contrast rises from 5.79:1 to 5.88:1. React Native apps using `@eventuras/ratio-ui-native` with the default Bureau theme pick it up through `@eventuras/ratio-ui-core`.
- 74a17c5: `CodeBlock`'s "Copy" label and toolbar icons are now readable in light mode. The light `--code-icon` token moves from `#697582` to `#5f6a77`. Against the code header the contrast rises from 4.2:1 to 4.9:1.
- 8f3aa4b: `h3` in `ratio-ui.css` gets its top margin again. The rule read `var(--space-md)`, a token that does not exist, so the margin computed to 0 and an `h3` sat directly under the text above it. It now reads `--space-m` (1.3125–1.5rem, between `h2`'s `--space-xl` and `h4`'s `--space-s`). Pages that use `ratio-ui.css` will see more space above every `h3` that does not follow another heading.
  
  Two classes that generated no CSS are fixed as well:
  
  - `Button` with `variant="text"`: the hover background is the translucent tint the class list asked for (`primary-200` at 20%, Tailwind v3's `bg-opacity-20`), not the solid `primary-200` it has shown since the Tailwind v4 upgrade.
  - `FileDrawer`: the preview frame's border uses `--border-1` (`border-border` was not a class), instead of the current text colour.
  
  A new build check, `check-token-refs`, fails on a `var(--…)` reference to a custom property that is not defined and has no fallback.
- 60b6458: Accessible names now contain the text the controls show (WCAG 2.5.3 Label in Name), so speech-input users can say what they see:
  
  - `CopyLabel`: the copy button is named by its label and value ("API key demo_api_key_…") instead of "Copy API key to clipboard". `labels.copyValue` still sets that sentence, now as the button's description.
  - `Chat.LinkPreviewCard` (link previews in `ChatLog` and `ChatMessageCard`): the card link is named by all of its text — site, title and description — followed by the new-tab note, instead of the title alone.
  - `CommandPalette`: the trigger button is named by its visible placeholder and shortcut hint instead of an `aria-label` that left the hint out. On narrow screens, where only the icon shows, the placeholder stays as screen-reader text. The button also declares its shortcut with `aria-keyshortcuts`.
  
  Tests that find these controls by their old names need the new ones.
- 9d54d08: A `Navbar` with `Navbar.Row`s is centred again. Its `mx-auto` was dropped by a later `m-0` in the same class list, so the bar sat at the left edge on wide screens.
- 07e5fc6: A `Navbar` with a `wash` now draws its muted text in the full text colour. Its links default to `--text-muted`, which in some themes fell under 4.5:1 over the coloured zones (Tabula, and Ink on paper). Apps that pass their own wash colours have more contrast to spend.
- b3dd4e1: A full-screen `PageOverlay` is now a modal dialog that handles focus. It moves focus into itself when it opens, so a screen reader announces it; until now its `aria-live` region mounted together with its content and was often not read. While it is open, Tab and Shift+Tab wrap around its controls and the page behind it cannot take focus. When it closes, focus goes back to where it was. It carries `aria-modal="true"`, and it no longer sets `aria-live`. It still renders in place, not in a portal, so server-rendered markup keeps it. `SessionWarning` uses it and gets the same behaviour. An inline overlay (`fullScreen={false}`) is unchanged.
- e370544: `RadioGroup` renders its group caption as a `<span>` instead of a `<label>`. The caption names the radio group through `aria-labelledby` and labels no single control, so a `<label>` was the wrong element. It looks the same.
- 0994633: The `secondary` variant of `Button`, and `Link variant="button-secondary"`, now stay readable inside a `.surface-dark` scope, such as `<Section dark>`, in a light theme. Before, the button took its dark `--card` fill from the scope but kept dark text, so the label nearly disappeared. The label now uses `--text`, which the scope switches together with `--card`.
- b8c11ed: Fix components that broke, or lost their styling, when rendered from a React Server Component.
  
  Checked in a Next.js 16 app router build, rendering each component from a server page:
  
  - **Lost classes, no error.** `<Link variant="button-…">` and `Announcement.Action` rendered as bare `<a>` tags: they read `buttonStyles` / `buttonSizes` from the client `Button` module, which a server component only sees as a client reference. The class maps now live in a module without `'use client'`.
  - **Build or prerender failures.** Importing `Menu`, `Dialog`, `AlertDialog`, `Drawer`, `FileDrawer`, `FileUpload`, `ProgressBar`, `ProgressRing`, `SplitButton`, `ToggleButton`, `NumberField`, `Setting`, `RadioGroup`, `toast`, `forms/Autocomplete` or the `forms` barrel from a server component failed the build. The interactive modules are now marked `'use client'`. `Setting` and `RadioGroup` stay server components: `Setting` no longer pulls in React Aria for a class string, and `RadioGroup` moved its change handler into a small client part, so it works from a server component when `onChange` is a server function. `CartLineItem` did the same for its remove and quantity handlers.
  - **`TextField` and `ErrorBoundary`.** `TextField` always set a ref on its input, which a server component may not do, so a server page failed at prerender; it now passes the caller's ref through and sets none otherwise. `ErrorBoundary` is a class component and is now marked `'use client'`, so it can wrap server-rendered children.
  - **Wrong layout from a server component.** `Navbar.Row` / `Navbar.Collapse`, `Button.Avatar`, `Menu.Trigger` / `Menu.Header` and `Drawer.Header` were found by `child.type` inside the client root, which receives a server component's children as lazy elements. The check now runs in the server-safe wrapper, so rows stack, the avatar pill tightens, the menu header sits above the list, and a drawer with a header shows one close button, from server and client components alike.
  - **`ProgressBar`, `ProgressRing` and `Meter`** now animate in with CSS instead of a state flag, so they render on the server and the server markup shows the real value instead of an empty bar until hydration. The animation timing is unchanged. `Meter` is no longer a client component, so `meterTone` can be called from a server component.
  - `Dialog.Content`, `Dialog.Footer`, `Drawer.Body`, `Drawer.Footer`, `Menu.Header` (with its `Name` / `Email` / `Role`) and `Menu.Chevron` are now plain server components; the other parts are client components that a server component can render with server-rendered children.
  
  The package build now runs `check:server-graph`, which fails when a module reachable from a public entry without crossing a `'use client'` boundary uses hooks, `createContext`, React Aria, an inline event handler, or reads a value from a client module.
- bd263e5: `Spinner` is hidden from assistive technology (`aria-hidden="true"`). It is a decorative SVG with no name, so a screen reader could announce it as an unlabelled image. `Loading` already announces its text next to the spinner; where `Spinner` is used on its own, give the surrounding element the status text.
- 83ed00a: `ToastRenderer`, `Menu` and `Stepper` now draw status colours from the theme's status token pairs, so their text stays readable in every theme.
  
  - **`ToastRenderer`:** info, success, warning and error toasts were white text on the status fill. On the warning fill that was unreadable. They now use each status's `*-on-solid` ink, and the close button follows that ink.
  - **`Menu`:** danger items (`variant="danger"`) used the error fill colour as text. They now use `--error-text`.
  - **`Stepper`:** the complete and error markers used the fixed `success-500` and `error-500` steps with white text. They now use the theme's `success` and `error` fills with their on-solid ink.
- 7b60ac4: `Table`'s scroll container is now a tab stop only while the table is wider than it. Before, every table added an extra, unnamed tab stop, even one that never scrolls. A wide table can still be scrolled by keyboard. The container measures overflow in a small client part, so the table markup still renders on the server.
- be11860: `Text color="secondary"` and `color="accent"` are readable now. They used the `--secondary` and `--accent` fills, and `--secondary` is a surface tint in every theme, so secondary text all but disappeared, and a bright accent such as Bureau's light ochre (`#f0b429`, 1.4:1 on its paper) failed in light themes.
  
  - **New theme tokens `--secondary-text` and `--accent-text`**: the secondary and accent colours as text, in the same hue with the lightness adjusted to reach WCAG AA (4.5:1) on `--surface` and `--card`. The standard, Bureau, Tabula and Ink themes set them in light and dark. Where an accent already reads (the standard ochre, Ink's, every dark arm), `--accent-text` is the accent itself.
  - **`Text`** reads `--secondary-text` and `--accent-text`, falling back to `--text-muted` when neither the theme nor the standard tokens define them. The props are unchanged.
  - **Custom themes**: if your theme changes `--secondary` or `--accent`, set the matching text token in each mode, or the standard theme's values apply:
  
    ```css
    :root[data-theme="acme"] {
      --secondary-text: #4b5563;
      --accent-text: #b45309;
    }
    :root[data-theme="acme"][data-color-scheme="dark"] {
      --secondary-text: #9ca3af;
      --accent-text: #fbbf24;
    }
    ```
  
    The token contract in `docs/authoring-themes.md` and `tokens/theme-template.css` list them.
  - **`@eventuras/ratio-ui-core`**: `ThemeMode` has two new optional keys, `secondaryText` and `accentText` (minor: new API). The Bureau and Tabula theme objects set them to the CSS values. A theme from `defineTheme` that leaves them out still type-checks, and `resolveTheme` fills them with `textMuted`, so `ResolvedMode` (the `colors` of `@eventuras/ratio-ui-native`'s `useTheme()`) always has both.
- Updated dependencies [41f1fab]
- Updated dependencies [42a155b]
- Updated dependencies [be11860]
  - @eventuras/ratio-ui-core@0.10.0

## 2.42.0

### Minor Changes

- 0a67229: Put the component styles of `@eventuras/ratio-ui` in the `components` cascade layer, so a utility in a `className` overrides a component's default.
  
  - Every component stylesheet (`Button.css`, `Card.css`, `Tree.css`, `Console.css`, …) is now in `@layer components`, below Tailwind's `utilities`. Until now they were unlayered and beat every utility: `<Card className="shadow-none">` kept its shadow, `<Button className="shadow-md">` stayed flat. Both now work. The tokens stay unlayered.
  - `ratio-ui.css` and `components.css` state the layer order `properties, theme, base, components, utilities` themselves, so it holds whether ratio-ui is imported before, after or without the app's own Tailwind.
  - What an app may notice: its own rules in `@layer components` now compete with ratio-ui's by specificity and order instead of always losing, and utilities it already passed in `className` that used to be ignored now apply. Unlayered app CSS still beats the component styles, now regardless of source order.
  - Visible changes that come with it: a `Card` with `hoverEffect` and a shadow now shows its hover glow, which the default shadow used to hide; the focus ring of `Announcement.Action` now shows; a `Blockquote` takes the padding and alignment utilities in its `className`.
  - Inside the components, styles that relied on beating their own utilities moved: the `Card` accent stripe and featured frame, the `Console` level and tag chips, the `CodeBlock` copy and wrap buttons, the `Hero` field's bottom edge, the `Timeline` gutter and the `Footer` publisher link render as before. The retro `Console`'s letter-spacing stays unlayered, as it applies to every element inside it.

## 2.41.1

### Patch Changes

- ccaec65: Move ratio-ui off its own deprecated APIs ahead of 3.0, and add a migration guide.
  
  - Internal buttons (`AlertDialog`, `FileDrawer`, `Pagination`, `ProductCard`, `SessionWarning`, `ThemeToggle`) use `onPress` and `isDisabled` instead of the deprecated `onClick` and `disabled`.
  - `Switch` is built on React Aria's `SwitchField` and `SwitchButton`, which replace the deprecated `Switch`. Its props, DOM and class hooks are unchanged.
  - `Form`'s `onSubmit` is typed from the `<form>` element instead of React's deprecated `FormEventHandler`. The accepted handlers are the same.
  - New guide, `docs/upgrading-to-3.md`: every deprecated prop and component with its replacement, and the move of dark mode to `data-color-scheme`.
- b43455b: `Tree`'s selection checkboxes are built on React Aria's `CheckboxField` and `CheckboxButton`, which replace the deprecated `Checkbox`. They look and behave as before.

## 2.41.0

### Minor Changes

- d64bb3b: `Avatar` can be used from a server component: it is now a client component (`'use client'`), as its fallback to the initials when the picture fails to load already made it. Before, importing it into a React Server Component failed with "useState only works in Client Components".
  
  `Avatar` takes `decorative`, for an avatar beside the person's visible name, as in a byline or a list of people: it is then hidden from assistive technology, so a screen reader says the name once instead of the label, the initials and the name.

### Patch Changes

- b819ae6: The `Footer.Brand` `display` example in the doc comment and the 2.40.0 changelog entry use an invented name.

## 2.40.0

### Minor Changes

- 6a1e414: `Chat.Prompt` (beta): a small form in a chat message, for a question the reader answers in the log.
  
  - A message's new optional `prompt` is data, so an agent can ask with a tool call. Two kinds: `confirm` (confirm or decline, one press, with its own button text and `tone: 'danger'`) and `choice` (pick one option, or several with `multiple`, then send). `dismissible` adds "Skip".
  - A prompt has a status. `open` shows the controls, `sending` holds them while the answer is on its way, `answered` replaces them with a receipt that stays in the log, and `closed` says it no longer takes an answer, with an optional `closedNote`. A prompt with a `response` and no `status` is answered.
  - `Chat.Log` renders the prompt under the message's text and reports the answer through the new `onRespond(messageId, response)`. The caller updates the message; the log keeps no state. Without `onRespond` prompts are read-only. `labels.prompt` holds the prompt's built-in text.
  - `ChatPrompt` is exported for use on its own, for example above a composer. The name is also the type of the prompt's data.
  - `Chat.MessageCard` shows a message's prompt read-only.
  - A prompt never takes focus when it arrives. After an answer, focus waits on the prompt, where the receipt appears. A tap on a prompt's options or buttons does not open the message's bar.
  - A `kind` the renderer does not know shows its title and description and no controls, so the message's `text` should still ask the question.
  
  `@eventuras/ratio-ui-core/chat`, for every renderer to share, gains `ChatLogMessage.prompt`, the types `ChatPrompt`, `ChatConfirmPrompt`, `ChatChoicePrompt`, `ChatPromptOption`, `ChatPromptResponse` and `ChatPromptStatus`, and the rules `promptStatus(prompt)` and `describePromptResponse(prompt, response, labels)`. `ChatLog` in `@eventuras/ratio-ui-native` does not render prompts yet.
- 7b59b68: `Footer.Brand` takes `display`: the wordmark very large and light, as the footer's closing line instead of a label. An `<em>` inside `name` is set in the accent italic, e.g. `name={<>Common<em>place</em></>}`. It scales with the viewport and wraps on a narrow one. On a `primary`, `secondary` or `accent` surface the `<em>` keeps the band's ink.
- be7fcd0: Three additions to `Hero`, each usable alone; together they make a front page's poster.
  
  - `surface="primary" | "accent" | "dark"`: a full-width fill, in the words `Footer` uses. On `primary` and `accent` the text tones, borders, `--primary` and `--accent` are re-derived from the field's ink, so titles, leads and buttons stay legible. New tokens `--hero-primary-bg`, `--hero-primary-fg`, `--hero-primary-accent`, `--hero-accent-bg`, `--hero-accent-fg` let a theme reskin the fields.
  - `disc`: a filled circle cropped by the top-right corner with two fine rings stepping away from it, in `--hero-disc`.
  - `Hero.Title display`: the title very large and light, like `Footer.Brand display`. An `<em>` takes the accent italic; `--hero-display-size` fits a long word on one line. `Hero.Title` also takes `style`.
- 2cd0114: Two `Teaser` variants and a display section title, the rest of the front-page poster.
  
  - `Teaser variant="feature"`: the one story on a raised card, its title very large and its lead set as a large italic pull line beside it. The columns stack on a narrow screen; a picture runs across the top.
  - `Teaser variant="numbered"`: a line in a numbered list behind a large italic numeral. Put each in an `<li>` of an `<ol>`; the number is the list item's own. Lead and picture are left out.
  - `Section.Title display`: one word very large and light in the primary colour, like `Hero.Title display` and `Footer.Brand display`.

### Patch Changes

- 59170f6: Fewer direct dependencies: `clsx` and `react-stately` are gone.
  
  - `useAsyncList` and `useTreeData` come from `react-aria-components`, which pins the `react-stately` they belong to, so an app can no longer end up with two copies of it.
  - `cn` joins class values itself, taking the same shapes as `clsx` (strings, arrays, objects, falsy values), and still lets a later Tailwind class win a conflict. Its `ClassValue` type is exported from `@eventuras/ratio-ui/utils`.
  - `Error`, `Accordion` and `NumberField` merge `className` with `cn`, like every other component: a class you pass now wins a conflict with the default.
- Updated dependencies [6a1e414]
  - @eventuras/ratio-ui-core@0.9.0

## 2.39.0

### Minor Changes

- 90a40df: Posters (beta): a template with named places, filled with text and pictures, laid out and drawn as one SVG.
  
  - `@eventuras/ratio-ui-core/posters`: `layoutPoster` fills a `PosterTemplate` (size, colours, frame, text and picture slots) with content and sets each text at the largest size that fits its box, cut with an ellipsis and reported in `overflow` when it does not. Text is set in the theme's display and body faces (`posterTypefaces(theme.font)`, the standard theme's by default) and measured from tables of the widths of every face the themes ship, so the server and the browser break the same lines. Also `fitText`, `wrapText`, `tableMeasure` and `POSTER_SIZES`.
  - `@eventuras/ratio-ui/posters`: `Poster` draws it as SVG and renders on the server; `PosterSvg` draws a layout made first; `fonts` takes a theme's `font`; `posterToBlob` turns the SVG into a PNG, JPEG or WebP in the browser, with the theme's faces embedded (`embedPosterFonts`).
  
  Templates, content and where drafts are kept stay with the app; the stories show a generator built around it.

### Patch Changes

- Updated dependencies [90a40df]
  - @eventuras/ratio-ui-core@0.8.0

## 2.38.0

### Minor Changes

- e48a538: `Chat.Log`: a roomier `cards` layout, beside the one-line log.
  
  - New `layout`: `'log'` (the default, unchanged) or `'cards'`. In `cards` each message gets a square avatar with the nick's initial, the nick and time on one line, and the text below at body size, lined up with the nick. One nick's consecutive messages share the avatar and that line, as long as they are at most five minutes apart; a later message's time waits in the avatar's column and shows with the bar. Dividers become a small capital label and a rule; events and `/me` actions stay one quiet line with no avatar.
  - New `avatar`: renders the app's own avatar into the square. Return nothing for the nick's initial.
  - Everything else works in both layouts: highlighted messages, mentions of `me`, role glyphs, reactions, the bar with "Copy link", the time as a permalink through `LinkComponent`, and `activeId` / `onActivate` taps.
  - New optional `timestamp` on a message (`Date` or epoch milliseconds), never shown, read for that five-minute rule. When either of two messages has none, the nick alone decides, so a pause does not split a group; put a divider in to do that.
  - New tokens `--chat-avatar-size` (36px) and `--chat-avatar-radius` (the theme's `--radius`, so square in Tabula). The square uses the existing `--chat-avatar-bg` and `--chat-avatar-fg`.
  
  `@eventuras/ratio-ui-core/chat`, for every renderer to share, gains the optional `ChatLogMessage.timestamp`; `continuesGroup(previous, message)`, the grouping rule, and its window `CHAT_GROUP_WINDOW_MS`; and `nickInitial(nick)`, a nick's first character upper-cased.

### Patch Changes

- Updated dependencies [e48a538]
- Updated dependencies [b2c9738]
  - @eventuras/ratio-ui-core@0.7.0

## 2.37.0

### Minor Changes

- 84ed491: `Chart.Tooltip`: a tooltip per category with every series' value, rendered on the server and shown on hover with CSS alone. `Chart.Legend interactive`: legend entries become toggles that fade a series out and back — the chart's only client component, a thin layer that marks the server-rendered marks as muted, so the stacks and the scale hold still. New tokens `--chart-hover`, `--chart-tip-bg`, `--chart-tip-border`, `--chart-tip-shadow` and `--chart-muted-opacity`.
- eeeabd8: New `@eventuras/ratio-ui/charts` (beta): `Chart`, bars and lines over categories, composed from parts — `Chart.Legend`, `Chart.Plot` with `Chart.Grid`, `Chart.Bars` (stacked, grouped, negative values), `Chart.Line`, `Chart.YAxis` and `Chart.XAxis`, and `Chart.Table`, the numbers behind a disclosure for screen readers. The root computes the scales once from `@eventuras/ratio-ui-core/charts` and hands them to every part, so the bars, the line, the grid and the axes agree on where zero is. Server-safe: no hooks, no context, no `'use client'`; marks are placed in percent, so a chart follows its container's width with no measuring. `format` takes a locale and `Intl.NumberFormat` options. New `--chart-*` tokens: a six-colour series palette from the theme's own colours, and the grid, axis, height, bar radius and line width; Tabula squares the bars.
- 10e16e5: `Shelf` (beta), at `@eventuras/ratio-ui/shelf`: a palette of tiles to pull onto a work surface, such as field types onto a form or parts onto a bench. `Shelf.Group` titles a run of tiles; `Shelf.Tile` has a picture, a name, an optional count, and an optional `locked` reason that keeps it visible but dimmed and says why on hover and focus. It is a rail beside the surface from `lg` and a tray along the bottom below (`shape`), with tiles stacked or inline (`tile`).
  
  Three ways in, all equal: drag a tile (a ghost follows the pointer, and a drop outside any surface or Escape cancels), tap it, or press Enter or Space on it. `onAdd(item, via)` reports each add once, and a live region reads adds and cancels out in the app's words (`labels`). `useShelfSurface({ onDrop })` makes any element a drop surface: it learns where a drop lands in its own coordinates, and `over` follows a drag across it. Pointer events only, one pointer at a time, with no drag-and-drop library.
  
  The icon set gains `Lock`.
- 9454e5e: `Surface` (beta), at `@eventuras/ratio-ui/shelf`: where the things from a `Shelf` land, in three layouts. `Surface.Column` is one ordered column with an insertion line; `Surface.Rows` is a column of rows with item widths in twelfths, where a drop between rows makes a new row and a drop beside an item splits its row, wrapping to one column below `md`; `Surface.Grid` is `columns × rows` cells of `cell` pixels, where items snap to cells, never overlap, and keep their cell positions when the grid or cell size changes, with optional corner dots (`showCells`).
  
  Each layout shares one frame: a drop zone with an empty state, one selected item, the keyboard (arrow keys select; Enter picks up, arrow keys move, Enter drops, Escape puts back; Delete removes), pointer drags of items already on it, focus on the item just added from a shelf however it came, an optional undo/redo toolbar over the app's own stack (`history`), and a live region in the app's words (`labels`). The app keeps the list: every change goes to `onChange`, and `onDrop` can refuse a tile. `findFreeCell` and `nextRow` help place a tapped tile.
  
  `Shelf.Tile` takes an optional `size` (`{ w, h }`), handed on as `item.size`, so a grid knows a drop's footprint before it lands. The icon set gains `Undo2` and `Redo2`.

### Patch Changes

- Updated dependencies [eeeabd8]
- Updated dependencies [84ed491]
  - @eventuras/ratio-ui-core@0.6.0

## 2.36.0

### Minor Changes

- 42aefdd: Render continuous snow and rain with play() and useFx(), and export winter, nationalDay and newYear occasion presets. Pause the shared animation loop on hidden tabs, preserve preset palettes, and clean up ambient effects on stop, unmount or a change to reduced/disabled motion.
- 107905b: `Badge` gets `variant="soft"`: a small tinted pill in sentence case with the status colour as text and no border, for the state of a row in a list or table ("Published", "Draft", "Full"). `tone` applies to it like to `filled` and `count`.
- 134c22d: `@eventuras/ratio-ui/fx` plays `fireworks` and `lightning`. Lightning draws its bolt with a glow, lights the page through the model's flash cap (at most three flashes a second, under white-out, shared by every effect on the page), and with `shake` shakes the element it strikes on top of its own transform. `sound: true` adds thunder, a low rumble of filtered noise, only after the reader has interacted with the page and only under full motion.
- 266676d: New `Header` layout (`@eventuras/ratio-ui/layout/Header`): the top of a page, a section or an article, as a `<header>` with a heading block on the leading edge and `Header.Actions` on the trailing edge, in one row that wraps the actions under the heading when the two do not fit (`--header-lead-min`, 16rem by default). The heading block is composed, not configured: a `Heading.Group` with an eyebrow, the title and a line of `Text`, or a title with a `Badge` beside it. `align` lines the actions up with the heading block's first line, middle, last line or baseline. No margins; server-safe.
- d582ef6: New `Meter` in `@eventuras/ratio-ui/visuals/Progress`: a thin bar for a value against its ceiling (registrations against capacity), with `tone` and `thresholds` that change it as the value climbs, `role="meter"` with `aria-valuenow`/`aria-valuemax`/`aria-valuetext`, and `height`. `meterTone` resolves the tone for a fraction.
- e3f540e: New `RowTable` (beta) in `@eventuras/ratio-ui/core/RowTable`: the list of an admin overview, one row per item with column definitions (`header`, `render`, `width`, `hideBelow`, `align`). `rowHref` makes every row a link through an overlay on the first cell, with a hover background and a chevron; `empty` takes the rows' place. Built as a grid with ARIA table roles, so the rows stack below `stackBelow` while the header stays readable to screen readers.
- 3547cd1: `Tabs` gets `size="sm"`: the compact bar for filtering what a panel shows, with smaller text, tighter padding and less room above the panel. `TabsSize` is exported.
- 8731436: Add opt-in `AchievementBadge celebrate` for one tier-coloured confetti burst when earned. Respect motion preferences and clean up on disable, loss of earned state or unmount; rerenders do not replay the celebration. Keep standalone badge art server-compatible.
- 849e8af: `Timeline` (beta) gains what an activity feed needs: `Timeline.Group` with a `label` for day or phase headers, `gutter` on the root to put every item's timestamp in a column left of the rail, and `layout="activity"` on an item, where the title is the sentence (actor in bold, target a link) and children the detail line. `TimelineGroupProps`, `TimelineItemLayout` and `TimelineMarker` are exported.
- 8c02eed: New `@eventuras/ratio-ui/fx` (beta): visual effects on the page. `play(effect, { origin, colors, seed, … })` draws `confetti` or `sparkles` from an element or a point on one canvas over the page (`pointer-events: none`, `aria-hidden`, removed when the effect is over), in the theme's primary, accent and status colours unless given others or a badge tier's metal. It returns `{ motion, finished, stop }`. Under `prefers-reduced-motion` nothing moves and the element gets a ring for a moment; inside `data-motion="none"` nothing happens. `useFx()` is the React hook that stops a component's effects when it unmounts. The effects and their rules come from `@eventuras/ratio-ui-core/fx` and are re-exported.

### Patch Changes

- af743d6: Keep every breadcrumb after hydration and render decorative separators inside collection items. Allow a localized aria-label and expose current-page semantics for native and custom router links.
- c5675a0: Improve light-mode chat voice and self nickname contrast by using the existing accent-800 semantic alias. Keep the matching ratio-ui-core theme reference in sync. Preserve the dark-mode voice alias and global palette.
- 2749129: `Grid`'s column classes are now written out instead of built from a template literal, so every `cols` value (1–6) reaches the bundle; `cols={{ lg: 2 }}` and other values no story used did nothing in an app. `cols.base` sets the columns from the narrowest screen, `gap` takes the spacing scale, and `className` is accepted. `cols` still takes any number; counts beyond 1–6 render their class as before and need the app's own Tailwind build. `grid-cols-1` … `6`, bare and under `sm:`/`md:`/`lg:`, are now among the utilities the bundled CSS guarantees; `docs/css-exports.md` lists them, the layout primitives to reach for first, and the status token names.
- 1244dbe: `useKeyboardShortcut` (and `SearchField`'s `shortcut`) now works for single-key shortcuts such as `'/'`. A printable non-letter key is matched on the character it produces and Shift is ignored for it, so `/` matches on Norwegian and other layouts where it is Shift+7. A combo without a modifier no longer fires, or swallows the keystroke, while the user is typing in an input, textarea, select or contenteditable element; pass `allowInEditable: true` to opt in. `isEditableTarget` is exported from `hooks`.
- f2e40a8: Relax the Node engine requirement to >=22 (drop the <25 upper bound).
- 8acd553: Associate TextField and PhoneInput hints and errors with their resolved input IDs, merge caller aria-describedby references without duplicates, and expose errors as descriptions rather than extra labels.
- f1ca27d: Keep absolutely positioned table-cell content, including screen-reader-only labels, inside the horizontal scroll wrapper so wide tables do not widen mobile pages.
- Updated dependencies [42aefdd]
- Updated dependencies [c5675a0]
- Updated dependencies [2fd0eb2]
- Updated dependencies [134c22d]
- Updated dependencies [f2e40a8]
  - @eventuras/ratio-ui-core@0.5.0

## 2.35.1

### Patch Changes

- Updated dependencies [cef3e23]
  - @eventuras/ratio-ui-core@0.4.0

## 2.35.0

### Minor Changes

- 3b16620: New `@eventuras/ratio-ui/badges` (beta): Open Badges on the page. `AchievementBadge` draws an Open Badges achievement as a medallion — four shapes, three metals, a glyph or a symbol in the middle, a caption — with its name, criteria and the date it was earned; without a credential it is locked, or `in-progress` with the way there around the rim; `tile`, `row` and `art` layouts. `AchievementBadgeArt` is the medallion alone as self-contained SVG, for the page or for the file to bake. `Diploma` is a sheet in a double frame — eyebrow, title, recipient, text, the achievements as badges, signatures and the small print — that prints as it shows. New `--badge-*` and `--diploma-*` tokens; Tabula thickens the frames. The data and baking from `@eventuras/ratio-ui-core/badges` are re-exported.
- c978534: New `Teaser`: one story as a link — picture, eyebrow, title and lead, in the magazine look. Three variants: `md`, a card for a grid; `lg`, the lead story with a 16:9 picture and a display-size title; and `row`, a compact line with a small picture on the right, for a list of the next courses or the latest in a topic. The picture is any image element, fitted to the frame; `LinkComponent` takes a router link; `titleAs` sets the heading level (default `h3`). Plain markup and CSS from the semantic tokens, server-safe.

### Patch Changes

- Updated dependencies [3b16620]
  - @eventuras/ratio-ui-core@0.3.0

## 2.34.2

### Patch Changes

- 5cd6181: Tabula's `--text-subtle` is a shade darker, `#566265`: the old `#5e6a6d` read 4.3:1 on the sand page, under the 4.5:1 WCAG AA asks of small text, and the footer sets its column headings and bottom line in it. Now 4.8:1 on the sand and 6.3:1 on the sheet.

## 2.34.1

### Patch Changes

- d45ef84: The package ships its type declarations again. 2.34.0 went out without a single `.d.ts`: `@eventuras/vite-config` 0.4.0 stopped emitting them from the Vite build, and the type check that ran before it wrote its output where Vite then emptied the folder. `@eventuras/vite-config` 0.5.0 emits them from `vite build` again, stories and tests left out, so the build moves to it; the type check up front is `--noEmit` now.

## 2.34.0

### Minor Changes

- d7fa74d: `--choice-*` tokens: the frame, corner and resting text of a choice box. `RadioGroup` options and `ToggleButton` tiles (so `ToggleButtonGroup`'s `tiles` too) read them; the standard look is unchanged. Tabula frames its choices 3px in the primary, square, with the tile's text in the primary.
- ee7551a: `Flowchart`: boxes on a grid, joined by lines. Each `Flowchart.Node` says which boxes it follows (`from`), takes its place with `span` and `align`, and the chart draws the lines at right angles (or `connector="straight"`). The boxes are framed `Card`s, sized by the `--flowchart-*` tokens; Tabula frames them 4px in the condensed face.
  
  `Patchbay` learns two things for it: `connector` (`cable`, `straight` or `elbow`: a hanging patch cable, one line for a quiz, right angles for a diagram) and `anchor` ports (a point a line ends at, with no socket drawn), for a `readOnly` diagram.
- 66197c3: `Setting`: a setting's name over its control, for the controls that are not form fields: a `Counter` for the tempo, a `ToggleButtonGroup` for the meter, a `Select`, a row of `Knob`s. The name is set like a field's label, and it names the control for a screen reader: one unnamed child gets `aria-labelledby` (and `aria-describedby` from the description). `inline` puts the name beside the control, for a `Switch`.
  
  `Counter`, `ToggleButtonGroup` and `Select` take `aria-labelledby` and `aria-describedby`.
- 24e4263: `Stamp`: a word in capitals in a frame, at a slant, as a rubber stamp lands on a paper that has been through the office. Ink only, in the primary or a status colour (`tone`), two sizes, `tilt` in degrees, and `decorative` for a stamp whose word the page already says. The frame, face, corner and slant are the `--stamp-*` tokens; Tabula stamps thicker, square, in its condensed face.
- a155bf0: The `tabula` theme: the printed sheet. White sheets in thick petrol frames on a sand page, no rounded corner anywhere, Fira Sans Condensed for the big words and the small print, and no shadow but the soft one under a button. Load `themes/tabula.css` and, for the fonts, `themes/tabula-fonts.css`; set `data-theme="tabula"`.
  
  Three things a theme can now set without touching a component:
  
  - `--input-*` tokens: the paper a field is printed on, its frame and its corner. `TextField` and the bare `Input` read them. `TextField` is unchanged; `Input` takes the same 2px frame as `TextField`, where it had 1px.
  - `--eyebrow-*` tokens: the face, size, weight and tracking of `Heading.Eyebrow`.
  - `Card.Meta`: the top corners of a card, small print in capitals and the primary colour with one item at each end. With `Card.Footer` a card has something in all four corners.
- 8b1c5cd: `ToggleGrid` follows the playhead: `followActive` scrolls the grid on when `activeColumn` leaves the visible part, a page at a time, so the step playing is always in view (smooth, unless the reader prefers reduced motion); `columnWidth` sets the least width of a column, so the steps stay a finger wide however many there are and the grid scrolls sideways below it. Row headers now stay put at the left while the steps scroll under them.

### Patch Changes

- a155bf0: `Knob` stays a circle in every theme. It drew its arc and face with the pill radius, which Bureau squares off, so a Bureau knob was a square with a rotating square inside. Round controls are circles; pills are pills.

## 2.33.0

### Minor Changes

- c2c9f61: `ToggleGrid` takes `cellData`: a plain map from cell key to what the cell is besides on. The grid reads one field, `span` — how many columns the cell covers, a held note, a booking over several hours — and leaves the rest of each object to the app, so a velocity or an accent rides along untouched. Controlled with `onCellDataChange` or uncontrolled with `defaultCellData`, and stored as it is, since it is plain JSON. A long cell draws as one bar across its columns, and the playhead frames it while inside. Pressing an on cell picks it up; a later cell in the row sets the length; the same cell again shortens a long one to one step and removes a short one; Shift+arrow adjusts by one from the keyboard, Escape puts it down. A live region speaks each step, with `labels` for the text. New `readOnly` renders the grid as plain markup, so a server component can show a saved melody or a booked week with it.

## 2.32.0

### Minor Changes

- 440a679: New `Patchbay` (beta), under `forms`: connect things with cables — an oscillator to a filter, a question to its answer, a battery to a lamp. `Patchbay.Port` is a socket that sits in ordinary markup (a card's footer, a column of a list); the board measures the ports and draws the cables on top, following the layout as it changes. Connect by dragging from one port to another, by pressing one and then the other, or with the keyboard (Enter picks a port up, Tab to the other, Enter connects, Escape puts it down); the same gesture on a cable that exists removes it, as does selecting the cable and pressing Delete, or its remove button. One output may feed many inputs and one input take many outputs; `canConnect` is where an app says otherwise. `connections` + `onConnectionsChange`, or `defaultConnections`; `readOnly` for a diagram; `flow` for dashes moving along the cables (still for reduced motion); `labels` for the spoken text. Colours from the new `--patchbay-cable`, `--patchbay-cable-shadow`, `--patchbay-port-bg` and `--patchbay-port-border` tokens, and each port's `color`.
- 898d84c: Three controls for a panel of parameters, all beta, under `forms`:
  
  - `Knob`: a rotary control for one continuous value — drag up or down (Shift for fine movement), arrow keys with focus (Page Up/Down for a tenth of the turn, Home/End for the ends), double-click back to `defaultValue`. `scale="log"` spreads the turn evenly over octaves, for frequency and time; `step` snaps a linear knob. A `role="slider"`, with `formatValue` as the spoken value. `knobToNormal` and `knobFromNormal` are exported for anyone mapping the same scale elsewhere.
  - `Counter`: a value with − and + round it in a pill, one `step` per press, inactive at `minValue` and `maxValue`. `formatValue` writes it the way it reads ("110 bpm", "+1"); `labels` name the buttons. For a handful of steps that are nudged, where `NumberField` would be typed.
  - `ToggleGrid`: a matrix of on/off cells with a header per row and a label per column — notes on beats, people on hours. Selection is a set of `row:column` keys (`toggleGridKey`), controlled or uncontrolled; `activeColumn` frames one column for a playhead; a row `color` carries through to its selected cells; `onRowPress` makes the row headers buttons.
  
  `ToggleButtonGroup` takes `variant="tiles"` (beta): equal-width blocks that stack an option's new `icon` over its label, for a choice among a few things best shown rather than named. The matching `ToggleButton` variant is `tile`.
  
  For the same panel on a phone:
  
  - `Knob` reads its colours from the new `--knob-fill`, `--knob-track`, `--knob-face` and `--knob-pointer` tokens, so a dark instrument panel can reskin its knobs in a scope.
  - `Card` takes `collapsible` (beta): the card renders as a native `<details>`, its new `Card.Header` as the `<summary>` and the rest of the children as the body — `defaultOpen`, or `open` with `onToggle`. Cards that share a `name` open one at a time, the browser closing the rest. `Card.Header` takes `summary`: one truncated line at the end of the header, so a closed card still tells what is inside. `Card.Body` is the content between them, optional, grown to fill the card. `Card.Footer` is the bottom row — inputs and outputs, a status and an action — ruled off from the content and sunk to the bottom, so footers line up across a row of cards of different heights.
  - `useMediaQuery(query)` under `hooks`: whether a media query matches, `false` on the server and during hydration, for the layout decisions CSS cannot make — which component to render, whether a panel starts collapsed.

## 2.31.1

### Patch Changes

- Updated dependencies [622c7dc]
- Updated dependencies [f2cde73]
  - @eventuras/ratio-ui-core@0.2.0

## 2.31.0

### Minor Changes

- a34cf9b: New `AppShell` (beta): the column a page sits in — `AppShell.Header`, `AppShell.Main` and the footer — at least the height of the window, with the footer at the bottom of a short page. It wires what each page would otherwise have to remember: the landmarks (`<header>`, and `<main id="main">`) and a `SkipLink` first, to `AppShell.Main` (text in `labels.skipLink`, off with `skipLink={false}`). `AppShell.Header sticky` pins the header to the top. `frame` draws a frame in the primary colour round the whole page, from the new `--app-shell-frame-color` and `--app-shell-frame-width` tokens (6–12px, fluid); in dark mode the frame steps back into the surface. Set `--app-shell-frame-width: 0` on the page to let a reader turn it off. Plain markup and CSS, server-safe.
- 12b6f96: Bureau: teal and one grotesk. The primary is teal (`#006a7d` in light, a muted `#4fa3ae` in dark) instead of navy and blue, with a teal primary scale; the focus ring follows, and `--border-2` is the ink. Display and body are both Fira Sans (SIL OFL) instead of Pixelify Sans and Archivo; Space Mono stays for mono. `themes/bureau-fonts.css` now ships Fira Sans (400–800, italic 400/700) and Space Mono, so apps that import it get the new files with no change; the Pixelify Sans and Archivo files are gone. `@eventuras/ratio-ui-core`'s `bureau` follows (`font.display` and `font.body` are `'Fira Sans'`), so native apps load `FiraSans` instead of the two old families.
  
  `Card` takes `featured`: the card that should stand out. Its edge comes from the new `--card-featured-border-width`, `--card-featured-border-color` and `--card-featured-shadow` tokens — a 2px primary frame by default, a thick 8px poster frame without shadow in Bureau. Override the tokens per page to let a reader turn the frame down.
  
  New `BrandMark` (beta): a logo slot with a name, subtitle and tagline beside or under it — `BrandMark.Logo` (an image by `src` (its `alt` empty by default, decorative beside the name), or a logo element as children — one of them, no placeholder and no default logo; an empty `src` renders nothing), `BrandMark.Name`, `BrandMark.Subtitle`, `BrandMark.Tagline`; `layout="row|stacked"`, `size="md|lg"`. Colour is inherited, so it reads on a navbar and on a coloured band.
  
  `Footer` takes `surface`: `default` (as before), `transparent`, `primary`, `secondary`, `accent` or `dark`. A coloured footer is a local token scope — text tones and borders re-derived from the band's ink, at AA — so the blocks stay legible; tags become solid stamps. Fill and ink come from the new `--footer-*-bg` / `--footer-*-fg` tokens; in dark mode the primary and accent bands step back into the surface. `dark` still works and is deprecated in favour of `surface="dark"`.

### Patch Changes

- e71c292: The chat's data and rules move to `@eventuras/ratio-ui-core/chat` (beta), so the web and the native chat log read a message the same way:
  
  - Types: `ChatLogMessage`, `ChatReaction`, `ChatLinkPreview`, `ChatRole`.
  - Rules: `segmentChatText` (links and mentions), `sameNick` and `mentionsNick`, and `hostOf`, `previewLabel` and `hasPreviewContent` for link previews. `hostOf` reads the host with a pattern rather than `new URL()`, whose `hostname` React Native does not implement.
  - Unit-tested in core, where until now the segmenter was only covered through Storybook.
  
  `@eventuras/ratio-ui` depends on `@eventuras/ratio-ui-core` and its `Chat.*` components use these rules. Its public exports are unchanged: `ChatLogMessage`, `ChatRole`, `ChatReaction` and `ChatLinkPreview` are re-exported from `@eventuras/ratio-ui/chat`. A correction to an earlier changelog entry: the highlighted row in `Chat.Log` (`highlightedId`) has a primary-coloured edge, not an accent one.
  
  `@eventuras/ratio-ui-native` marks every component and its props `@beta`, and its LICENSE header names the package. `ratio-ui-core` marks its component tokens and scales `@beta`, and its README says the package is beta.
- Updated dependencies [12b6f96]
- Updated dependencies [e71c292]
- Updated dependencies [1c90770]
- Updated dependencies [ba2dfd5]
- Updated dependencies [775797c]
  - @eventuras/ratio-ui-core@0.1.0

## 2.30.0

### Minor Changes

- f14bb68: Chat: `Chat.Log` and `Chat.MessageCard` take `LinkComponent`, the name every other
  linking component uses.
  
  - New `LinkComponent` on both, typed as `NavTreeProps['LinkComponent']` — the same prop
    `Chat.ChannelList`, `NavTree`, `Navbar` and `Breadcrumbs` already take. `Chat.Log`
    renders the time link on messages with an `href` through it; `Chat.MessageCard` renders
    the `roomHref` link.
  - `linkAs` is deprecated on both and still honoured, so nothing breaks. `LinkComponent`
    wins when both are passed. Removed in 3.0.
- 19aafce: `Chat.Log`: a tap can open a message's bar, so touch reaches it at all.
  
  The bar over a message shows on hover and on keyboard focus. A phone has neither, so its
  quick reactions, the picker and "Copy link" were unreachable there — verified on an
  emulated iPhone, where tapping a message changed nothing.
  
  - New `activeId`: the message whose bar is open.
  - New `onActivate`: called with the message a tap landed on, or `undefined` when the tap
    closed it or missed. Both are controlled, as `highlightedId` is — the log keeps no state
    of its own, so the caller decides what is open.
  - Without `onActivate` the log does not listen for taps at all, so nothing changes for
    callers that don't want it.
  - Taps that land on a link or a button pass through untouched, so the text's own URLs and
    the time's permalink still work, and the bar's own buttons stay pressable. A gesture
    that drifts more than 10px is a scroll, not a tap. Driven by `pointerType`, not a media
    query, so a touch on a hybrid laptop behaves like one on a phone.
  - The open row carries `data-active`.

### Patch Changes

- 72445d9: Chat: rename the internal `chatText.ts` to `chatTextSegments.ts`.
  
  It differed from the `ChatText.tsx` component only in casing, so on a case-insensitive
  filesystem `./ChatText` and `./chatText` resolved to the same module: `tsc` reported the
  collision and the chat stories failed to import `ChatText` at all. Neither module is part
  of the public API — nothing is exported from `@eventuras/ratio-ui/chat` under either name,
  so this changes no public surface.

## 2.29.0

### Minor Changes

- d4b993a: Chat.Log: links to single messages, and a card for a message on its own.
  
  - `ChatLogMessage.href`: the message's own address. The time becomes a link to it, rendered through the new `linkAs` prop (a router's Link, `'a'` by default), named by the new `labels.messageLink` ("Message from ingrid at 09:42"). Without `href` the time stays plain text.
  - `highlightedId`: the row with that id gets a tinted background, an accent edge and `aria-current="true"`, and the log scrolls it to the middle of its own scroll box (instant with `prefers-reduced-motion`). If the row isn't there yet, the scroll happens when it arrives; once per id, so later messages don't pull the view back. Every row carries `data-message-id`.
  - `onCopyLink`: adds a "Copy link" button (`labels.copyLink`) to the reaction bar on messages with an `href`. The caller copies, since it knows the absolute URL. A read-only log gets a bar with just that button.
  - New `Chat.MessageCard` (`ChatMessageCard`, exported from `@eventuras/ratio-ui/chat`, `@beta`): one message on its own page, with author, date and room on a small line, the text with links and mentions, the link preview, read-only reactions, a "See in the room" link and a removed state.
  - `Chat.ReactionBar` gains `onCopyLink` and `copyLinkLabel`.

## 2.28.0

### Minor Changes

- f23cc89: Chat.Log: links and link previews.
  
  - http(s) URLs in `msg` and `action` rows are now links that open in a new tab (`rel="noopener noreferrer ugc"`), with a screen-reader note from the new `labels.opensInNewTab`. Sentence punctuation stays outside the link, a parenthesis that opens inside the URL stays in it, a `@nick` inside a URL is not a mention, and long URLs break anywhere so they never widen the log. Other schemes and bare `www.` hosts stay plain text.
  - A `@` in the middle of a word (`desk@example.org`) is no longer a mention.
  - New `ChatLogMessage.preview` (`ChatLinkPreview`, exported from `@eventuras/ratio-ui/chat`): a card under the text with site name (or the URL's host), title, description and a fixed-size square thumbnail. The whole card is one link, named by the title. It spans the row when the log is narrow. The log never fetches previews; the caller passes them. Messages without `preview` look exactly as before.
- eaa4249: GitHub alerts work out of the box. `MarkdownContent` now renders `> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]` and `> [!CAUTION]` as a `Panel` with the type's icon and title, in the GitHub style: a coloured stripe on the left and a coloured title. Before this they needed three props (`remarkPlugins`, `sanitizeSchemaExtension`, `customComponents`) and otherwise showed as a quote starting with a literal `[!NOTE]`.
  
  - New `callouts` prop (default `true`). `callouts={false}` keeps alerts as plain blockquotes.
  - New `labels.callouts` translates the five titles, which fall back to English.
  - Lucide icons (Info, Lightbulb, MessageSquareWarning, AlertTriangle, OctagonAlert) replace the emoji. `IMPORTANT` takes the primary colour, so it no longer looks like `NOTE`.
  - The panels are no longer live regions. A `CAUTION` in static content used to be announced as `role="alert"`.
  - `createCalloutComponents(labels)` is exported for custom setups. `calloutComponents` still works, and passing the three props yourself is harmless.
  - `@eventuras/ratio-ui` exports the `Lightbulb`, `MessageSquareWarning` and `OctagonAlert` icons. The `@eventuras/markdown` peer range moves to `^2.28.0` for them.

### Patch Changes

- 5d062ce: Chat.Log: a narrow log stacks each message. Below 32rem of log width (a phone, or a side panel; the log measures itself, not the viewport) the nick and time share one line and the text, reactions and link preview take the full width below. Wider logs keep the column layout. Events, actions and dividers are unchanged. The `ChatLinkPreview.image` doc now says `width` and `height` are the source image's dimensions; the card shows a fixed square thumbnail and does not read them.
- ccc1b7a: Unauthorized: the icon now sits above the title instead of beside it, so the title is truly centred. The bouncing plus sign is replaced by a still shield icon. The paragraphs get a readable max width, side padding and balanced line breaks, and `text-md`, which isn't a Tailwind class, is replaced by `text-base`.

## 2.27.0

### Minor Changes

- 9abd8c8: Bureau theme: new opt-in `@eventuras/ratio-ui/themes/bureau-fonts.css` ships self-hosted WOFF2 for Pixelify Sans, Archivo and Space Mono (latin and latin-ext, SIL OFL 1.1). Import it next to `themes/bureau.css` to get the theme's own type instead of the system fallbacks.
  
  Bureau also sets `--font-serif` to the pixel display face, so components that set display text with `font-serif` (Hero, Section, ValueTile, Avatar initials, the Menu header, DescriptionList facts) follow the theme.
  
  Pagination: adds space between the buttons and the page status.
- ef25005: New runtime tokens so a theme can restyle the last soft shadows:
  
  - `--card-hover-shadow` / `--card-hover-shadow-tile`: the hover lift of interactive Card and Strip.
  - `--navbar-shadow`: the elevated Navbar, light and dark.
  - `--control-shadow` / `--control-shadow-strong`: the Switch knob and a selected ToggleButton.
  
  The standard theme keeps the same values as before. Bureau uses its hard offset shadow for all of them, and makes `--focus-ring` solid, so focus shows as a crisp line instead of a haze.
- 398670a: Floating surfaces take their shadow from runtime tokens, so a theme can restyle them:
  
  - `--popover-shadow`: Select, ListBox, Lookup, SplitButton menu, form popovers, Toast
  - `--panel-shadow`: CommandPalette, PageOverlay
  - `--overlay-shadow`: Dialog, Drawer
  - `--chat-bar-shadow`, `--chat-popover-shadow`: the chat reaction bar and its picker
  
  The defaults are the old shadows, so the standard theme looks the same. Bureau sets its hard offset shadow on all of them (new `--shadow-hard-lg` and `--shadow-hard-xl` steps), so dialogs, drawers, dropdowns and toasts match its buttons and cards.
- 0b45bd5: A new `--radius-pill` token (`rounded-pill`, default `9999px`) replaces `rounded-full` on pills, dots, badges, avatars, switches, steppers, toggle groups, the chat reaction bar and the like, so a theme can square them off. The standard theme looks the same.
  
  Bureau now squares nearly everything: `--radius-pill` is 3px, and it also sets `--chip-radius` and `--action-button-radius`. SplitButton's outer frame follows `--button-radius`. Only spinners and decorative circles stay round.

### Patch Changes

- 8535bf9: Bureau theme: the primary colour scale (`--color-primary-50…950`) is now bureau's own navy-to-blue ramp. Components that use a scale step directly no longer show the standard theme's teal on a bureau page. That includes the Strip date block, the active Navbar and SectionNav pills, the highlighted chat row and the chat reaction chips.
- 86645a6: Bureau theme: also sets `--radius-xs`, `--radius-md`, `--radius-2xl`, `--radius-3xl` and `--radius-overlay`. Before this, components that use `rounded-md` or `rounded-2xl` kept the standard theme's soft corners in bureau, and so did Dialog and Drawer panels. That includes Accordion, NavTree, Select, Toast and Announcement. They now get bureau's hard edge.

## 2.26.0

### Minor Changes

- f68c196: `Chat.Log` (beta) lets you add reactions to a message. With `onToggleReaction` set, hovering a message or giving it keyboard focus shows a bar with quick reactions (`quickReactions`) and a picker with more (`moreReactions`). Picking an emoji calls `onToggleReaction(messageId, emoji)`, the same callback the reactions under a message already use. The bar is also exported as `Chat.ReactionBar` for custom rows. New chat tokens: `--chat-row-hover-bg` and `--chat-popover-bg`.
- 6662002: `Menu`'s trigger and popover now take their look from `--menu-trigger-*`, `--menu-chevron-*` and `--menu-popover-*` tokens (in `tokens/menu.css`), so a theme can restyle the user menu the way `--button-*` restyles buttons.
  
  - **Bureau:** the menu now matches bureau buttons. The trigger has square-ish corners, an ink border and the hard shadow. Open, it is pressed down into its shadow and filled with the primary. The popover gets the hard shadow instead of the glow.
  - **Fix:** the open trigger's label was nearly invisible in dark mode, because the `dark:` text colour beat the open state's. It is now dark on the light fill.
- 7c0abea: The named themes `bureau` and `ink` are now opt-in stylesheets and no longer part of `ratio-ui.css`, so pages that don't use them don't download them. If you use one of them, import it after the main stylesheet:
  
  ```css
  @import '@eventuras/ratio-ui/ratio-ui.css';
  @import '@eventuras/ratio-ui/themes/bureau.css';
  @import '@eventuras/ratio-ui/themes/ink.css';
  ```
  
  The built-in `light` and `dark` themes are unchanged and still part of `ratio-ui.css`.
- d96d66c: - **Tree shaking:** `package.json` now declares `sideEffects` (only CSS files have side effects), so bundlers can drop the components you don't use. Importing one component from a barrel such as `@eventuras/ratio-ui/forms` no longer pulls in the whole barrel.
  - **`components.css` works now:** `@eventuras/ratio-ui/components.css` was documented but never exported. It now ships: ratio-ui's styles without the page-level `html`, `body`, heading and paragraph styles, for apps that style their own page.
  - **`global.css` export removed:** `@eventuras/ratio-ui/global.css` has pointed at a file that was never built since 1.0.0, so no import of it could have worked. Use `ratio-ui.css`, or `components.css` without the page-level styles.

## 2.25.0

### Minor Changes

- 1bde7d0: `Badge` takes `tone="inherit"` (beta): the host's text colour on a
  translucent tint of it. Compose a count inside a button, tab or link and it
  matches its host in every variant and theme. In a `Button`, wrap the text in
  `Button.Label` so the badge is spaced like the icon:
  
  ```tsx
  <Button icon={<ShoppingCart />}>
    <Button.Label>Checkout</Button.Label>
    <Badge variant="count" tone="inherit">3</Badge>
  </Button>
  ```
- 3695975: The chat components (beta) and `ThemeToggle` follow the `labels` model.
  
  - `Chat.Users` takes `labels` (`online(n)`, `away(n)`, `you`, `op`) with
    English defaults, so the headings and tags now show without setup; the
    component passes the counts. `onlineLabel`, `awayLabel`, `youLabel` and
    `opLabel` are deprecated. Return `null` from `labels.online` to hide the
    heading.
  - `Chat.Log` takes `labels.reactions` (`reactionsLabel` is deprecated), and
    `Chat.Reactions` defaults its `aria-label` to "Reactions", so the
    development warning about a missing name is gone.
  - `Chat.ChannelList`'s `labels` get English defaults ("3 unread",
    "Mentioned", "Muted", "12 members", the presence), so badges are never read
    as bare numbers.
  - `ThemeToggle` is named by what pressing it does ("Switch to dark mode" /
    "Switch to light mode", from `labels`) instead of a fixed "Toggle theme"
    plus a hidden text that the `aria-label` overrode and was never read. An
    explicit `aria-label` still wins.
- 58f7fbc: The chat layer (`@eventuras/ratio-ui/chat`) grows its room list and its
  people list, and the changelog catches up with the parts that landed before
  them. Everything in `chat/` is **beta**: prop shapes may change before
  release.
  
  - `ChatChannelList` — channels, private groups and direct messages under
    eyebrow labels, mapped onto `NavTree`. Rooms are buttons (`activeId` +
    `onSelect`) or links (`href` + `currentPath`); a room with unread messages
    reads as bold, a muted one recedes, and the right slot shows one thing at
    a time: the unread count, an `@`, the bell, or the member count.
  - `ChatUsers` — ops, then voiced users, then everyone else, alphabetically;
    your own row is tinted, and away people collapse to one line.
  - Earlier parts, for the record: `ChatLog` (the dense channel log with
    mentions and reactions), `ChatReactions`, `ChatPresenceDot`,
    `ChatUnreadBadge`, and the `--chat-*` tokens.
  - `BellOff` is re-exported from `icons`.
  
  Every piece of screen-reader text is a prop, so no English ships inside the
  components.
- 0a31627: One `className` rule across the form parts and `Menu.Trigger`: extra classes
  merge on top of the component's defaults (a later class wins a conflict), and
  a new `unstyled` prop drops the defaults to style from scratch. It applies to
  `Label`, `InputDescription`, `Input`, `TextField`, `Checkbox` (and
  `Checkbox.Label` / `Checkbox.Description`), `Fieldset`, `Form`, `ListBox`,
  `ListBoxItem` and `Menu.Trigger`, matching `Select` since 2.25.
  
  **Behaviour change:** these components used to drop their defaults whenever a
  `className` was passed. If you pass `className` to restyle one from scratch,
  for example an avatar-pill `Menu.Trigger`, add `unstyled`:
  
  ```tsx
  <Menu.Trigger unstyled className="inline-flex items-center gap-2 rounded-full …">
  ```
- 46fde15: The older one-off text props move to the same model as the rest: built-in
  text in `labels`, a component's own name in the native `aria-label`. The old
  props keep working and are marked `@deprecated` until the next major; when
  both are given, `labels` wins, then the old prop, then the English default.
  
  | Component | Old prop | Now |
  |---|---|---|
  | `FileDrawer` | `downloadLabel`, `closeLabel` | `labels.download`, `labels.close` |
  | `Panel`, `Announcement` | `dismissLabel` | `labels.dismiss` |
  | `Menu.ThemeToggle` | `lightLabel`, `darkLabel` | `labels.light`, `labels.dark` |
  | `Lookup` | `emptyState`, `minCharsMessage` | `labels.empty`, `labels.minChars(n)` |
  | `CommandPalette` | `emptyMessage` (with `{query}`) | `labels.empty(query)` |
  | `FileUpload` | `dropzoneLabel`, `buttonLabel` | `labels.dropHint`, `labels.browse` |
  | `Console.Group` | `countLabel` | `labels.count(n)` |
  | `ActionButton`, `Avatar`, `ThemeToggle`, `CopyButton`, `Navbar.Toggle` | `ariaLabel` | `aria-label` |
  | `CopyButton` | `withLabel` | `showLabel` |
  
  Content you choose per use stays an ordinary prop: `placeholder`,
  `ProductCard`'s `buttonText`, `AlertDialog`'s action labels, and the chat
  components' texts.
- 04ebf28: Field labels are now driven by `--label-*` tokens (`tokens/form.css`):
  `--label-font-size`, `--label-line-height`, `--label-font-weight`,
  `--label-color` and `--label-gap`. Override them per theme or scope to
  restyle every form label at once. Labels use the fluid `--font-size-sm`
  (0.88–0.96rem), so they grow slightly on wide screens.
  
  `Select`, `NumberField`, `FileUpload`, `RadioGroup` and `Lookup` now render
  their label through the shared `Label` styling instead of their own copies,
  so label and spacing are identical across fields. The gap between label and
  control is now 0.25rem everywhere (TextField and PhoneInput used 0.5rem).
- 12753df: Built-in text moves out of the components. Each component that ships text
  takes an optional `labels` object (with an exported `…Labels` type) whose
  entries fall back to English; a component's own accessible name is the native
  `aria-label`.
  
  - `labels`: `Loading` (with a new `showLabel`), `TableOfContents` (its
    visible title, which now names the `<nav>` via `aria-labelledby`), `Lookup`,
    `SearchField`, `ToastRenderer`, `PhoneInput` (including the length error, as
    a function), `Tree`, `NavTree`, `ThreeColumnLayout`, `Dialog`, `Drawer`,
    `ErrorBoundary` (the default fallback), `Unauthorized`, `CodeBlock`,
    `CopyButton`, `CopyLabel`, `TextField` (its copy button), `FileUpload`,
    `ThemeToggle`, `ObfuscatedEmail`, `Footer` (the publisher's organisation
    number), `CartLineItem` and `OrderSummary`.
  - `aria-label` with an English default: `Stepper`, `Schedule`, `Pagination`.
    `Pagination`'s `labels.navigation` is deprecated in favour of `aria-label`.
  
  **Visible change:** `CartLineItem`, `OrderSummary` and the footer publisher
  block shipped Norwegian text ("Fjern", "Antall", "inkl. mva",
  "Ordresammendrag", "Subtotal (eks. mva)", "MVA", "Org.nr."). They now default
  to English. To keep Norwegian:
  
  ```tsx
  <CartLineItem
    labels={{
      vatAmount: (vat) => `inkl. mva ${vat}`,
      totalIncludesVat: 'inkl. mva',
      quantity: 'Antall',
      decreaseQuantity: 'Reduser antall',
      increaseQuantity: 'Øk antall',
      remove: 'Fjern',
    }}
  />
  <OrderSummary
    title="Ordresammendrag"
    labels={{ subtotalExVat: 'Subtotal (eks. mva)', vat: 'MVA', total: 'Total' }}
  />
  <Footer.Publisher
    publisher={publisher}
    labels={{ organizationNumber: (n) => `Org.nr. ${n}` }}
  />
  ```
- c23bc9a: `NavTree` gains a button mode, beta: with `onAction`, rows without an `href`
  become buttons that report their key (`id`, else a string `title`), and
  `selectedKey` marks the current one — highlighted and auto-expanded like
  `currentPath`, announced with `aria-current="true"`. For navigation held in
  state rather than in the URL, like the rooms of a chat. Branches without an
  `href` still toggle, and links and buttons mix freely.
  
  Items also gain `emphasized` (bold, for unseen activity such as unread
  messages) and `muted` (dimmed, for something quiet on purpose).
- 9e1f8e0: `Pagination` takes `labels` to translate its text: `navigation`, `previous`,
  `next` and `status` (a function of the current and total page numbers). Each falls
  back to the English default. The root is now a `<nav>` landmark, named by
  `labels.navigation` (default "Pagination"). `PaginationProps` and
  `PaginationLabels` are exported.
- 22ae0ab: New `SkipLink` (`core/SkipLink`) for keyboard and screen reader users
  (WCAG 2.4.1). Hidden until focused, it slides in at the top of the viewport
  and moves focus to the target (default `#main`) when activated. Styled by
  new `--skip-link-*` tokens (`tokens/skip-link.css`).
  
  `ThreeColumnLayout` gives its `<main>` `id="main"` (configurable with
  `mainId`), so a default `SkipLink` works with it out of the box.

### Patch Changes

- 6afe504: Chat (beta) accessibility fixes:
  
  - `Chat.Log` tells screen readers when a message mentions you (`labels.mentionsYou`). Before, only the band showed it.
  - `Chat.Log` hides the `@` and `+` role glyphs and names the role instead (`labels.op`, `labels.voice`).
  - `Chat.Users` names the voice role for screen readers (`labels.voice`) and lists away people alphabetically.
  - `Chat.ChannelList` includes the mention in a room's screen-reader text when it also has unread messages.
- fa096f3: Drop unused dependencies. `@eventuras/datatable` no longer lists `lucide-react` as a peer dependency, since its icons come through `@eventuras/ratio-ui`. `@eventuras/ratio-ui` drops the `./components/*` export, which pointed at a folder that doesn't exist.
- 78b42b8: `Link` with a `button-*` variant now uses `Button`'s size classes, so it is
  the same height as a `Button` next to it (it used to inherit a larger font
  size). New `size` prop (`sm` | `md` | `lg`, default `md`) to match
  `Button`'s sizes.
- 1f3d52d: Clear all lint warnings, fixing the real bugs behind them:
  
  - `TextField`: `cols` now reaches the textarea and `noMargin` drops the wrapper's bottom margin. Both were accepted but ignored.
  - `Image`: the native `<img>` fallback no longer remounts on every render, and is lazy-loaded by default as documented.
  - `PhoneInput`, `CommandPalette`, `AlertDialog`, `ThemeToggle` and `ObfuscatedEmail` no longer set state in effects, which saves an extra render.
  - `Menu.ThemeToggle` no longer writes refs during render.
  - `Form`: `action` and `onSubmit` are typed as the native form's props instead of `any`.
  - `AutoComplete`: `filter` takes React Aria's type instead of `any`.
  - `Unauthorized`: `homeUrl` was never used and is now deprecated.
- 5c6a62f: `List`'s `markdown` and `markdown-compact` variants colour their markers
  with the theme's `--primary` instead of a fixed `blue-600`.
- b82e9a6: - `Link` with a `button-*` variant and `block` fills the row as a flex item,
    like `Button block`. It used to switch to plain `display: block`, which
    dropped the icon and label alignment.
  - `InputError` defaults to the theme's `text-error-text` instead of a fixed
    `text-red-500`, and `Unauthorized` uses `bg-error` / `text-error-on`
    instead of `bg-red-500` / `text-white`.
- a35be4f: `Select`'s `className` is now merged on top of the default wrapper classes
  instead of replacing them, so adding e.g. a width no longer drops the
  label-above-trigger layout. A conflicting class still wins (`w-48` over the
  default `w-full`).

## 2.24.0

### Minor Changes

- 0957542: Three small additions to core, all beta:

  - `ToggleButton variant="tint"` and `ToggleButtonGroup variant="tints"` — a
    standalone pill whose selected state is a soft fill (`--toggle-tint-bg`,
    `--toggle-tint-border`) and whose text never changes, for toggles inside
    content such as reactions. The group row wraps, is one tab stop, and takes
    any number of selections with `selectionMode="multiple"`.
  - `Badge variant="count"` — a small solid pill for a number or a single
    glyph — and `Badge tone="primary" | "accent"`, which colours a badge from
    the brand instead of a status (the same vocabulary as `Heading`).
  - `Chip.Dot variant="outline"` — the dot as a ring, for a state that is
    present but inactive, such as "away".

- 484ef60: `Panel` becomes composable. Form is split from surface: `accent` (`none`,
  `pill`, `flush`, `top`, `ring`, `tint`) decides how the status meets the edge,
  `surface` (`filled`, `card`, `outline`, `transparent`) decides what sits
  behind the content, and `size` moves padding and the title step. The root sets
  `--panel-solid/-bg/-border/-text` once per status and every treatment reads
  those four, so a status is one entry rather than a row per variant — which also
  retires `callout`'s dead `bg-transparent` and finally gives `neutral` a
  definition instead of raw palette classes with no dark mode.

  New parts: `Panel.Header` (with `icon` and `actions`), `Title`, `Description`,
  `Body` (`divided`, `scrollable`, `maxHeight`), `Footer` (`align`) and `Meta`,
  which renders a `DescriptionList variant="meta"` at the panel's padding.
  `collapsible` is a native `<details>`, so it works before hydration and
  find-in-page reaches closed content, and `open` with `onToggle` controls it;
  `loading` swaps the body for a skeleton; `href` makes the root a link. The
  panel stays server-safe.

  `role` is no longer tied to the shape. It derives from `status` — `error`
  announces as `alert`, `info`/`success`/`warning` as `status`, `neutral` not at
  all — and `role={null}` opts a status panel out of the live region, which is
  what server-rendered content wants. A link or collapsible panel keeps its
  native role instead. `dismissible` renders the close button but never hides
  the panel; the caller unmounts it, the same contract `Announcement` keeps, and
  it uses `ActionButton` so the target is 44px on small screens rather than the
  28px a hand-rolled button had.

  `variant` is kept as a deprecated preset over `accent` + `surface` and bare
  children are still wrapped in `Panel.Body`, so v1 call sites keep working. Two
  visual changes to expect: `status` now defaults to `neutral` instead of `info`,
  and `variant="callout"` is a true outline rather than a filled box — that one
  reaches the markdown callouts.

## 2.23.0

### Minor Changes

- cbdd2fd: `SectionNav` takes `glass` and `size`. `glass` is the page surface at 88% with
  a backdrop blur, the treatment `Navbar` already has — a detail page stacks the
  two rows, and with one opaque and one frosted they read as different
  materials. `size="sm"` trims the row from 3rem to 2.5rem; a pinned row is
  viewport the reader never gets back, and the labels are the same size either
  way, only the air around them changes. Both default to today's behaviour.

### Patch Changes

- cbdd2fd: `Menu` no longer drags the sticky header out of the viewport. Its popover was
  modal, and React Aria locks scrolling for modal overlays by setting
  `overflow: hidden` on the root element — which propagates to the viewport, so
  `position: sticky` has no scrollport left to stick within. Opening an account
  menu on a scrolled page therefore dropped the navbar and any sticky section
  nav to their static position at the top of the document, taking the open menu
  with them: measured at 1280×800 scrolled 700px, the navbar went from `top: 0`
  to `top: -700`.

  The popover is now non-modal, so nothing touches the root element and a menu
  no longer freezes the page it sits on. React Aria ties outside-press dismissal
  to the same switch (`isDismissable: !isNonModal`), so `Menu` handles that
  itself, including the press that closes it from its own trigger. Escape,
  blur, choosing an item and scrolling away all still close it, and the public
  API is unchanged.

  `Core/Navbar → Sticky Glass` shows a menu in a pinned bar, the case this
  fixes. It is verified by hand rather than by a play test: driving the popover
  from Storybook's test runner races with its own rendering, so the check lives
  in the pull request instead.

## 2.22.0

### Minor Changes

- 991f889: New built-in `ink` theme — quiet, near-black, elegant: the palette a site
  wears when it wants to be still (a memorial page, an evening programme, a
  literary brand). Semantic tokens only, in two arms on the named-theme axes:
  `data-theme="ink"` is paper — a greyer, quieter Linen with the ink as brand —
  and `data-color-scheme="dark"` is the ink itself, warm near-black with paper as
  brand, so buttons and links go quiet without any component knowing. One
  restrained ochre accent; status colours stay semantic. The primary _scale_ is a
  warm-grey ramp too, so chrome that reaches for a step directly (navbar pills,
  steppers, toggles) goes quiet as well. For a site that is
  always ink, pin `data-color-scheme="dark"` rather than syncing it to the OS —
  the `dark:` utilities key on the attribute, so a theme cannot be dark on its
  own (explained in `docs/authoring-themes.md`). Mourning becomes a recipe with
  no occasion CSS: `ink` pinned dark plus `data-motion="none"`. Storybook's mode
  switch gains 🖋️ Ink and 📄 Ink paper.

## 2.21.0

### Minor Changes

- 76efc1b: Occasions in `Hero`, completing the set opened in `Navbar`. `Hero.Motif` is
  the silhouette slot: one SVG in one colour, anchored to the bottom-right
  corner and always cropped by the hero's edge, `aria-hidden`. `arcs` draws
  concentric multiply rings off the top-right corner, one per colour — the
  brand mark's circle at hero scale, for flag colours. `Hero.Watermark` sets
  display text as a background layer — years, a volume number, a date — in
  outline serif in the surface's own ink, so it reads on light and dark heroes
  alike. `variant="memorial"` is the memorial hero: an ink surface with fine
  grain and a black band across the top-left corner — a fixed variant whose
  effects come with it, not as free tools; add the years with a watermark.

  The hero and its parts carry stable hook classes (`ratio-hero`,
  `ratio-hero__eyebrow`, `__title`, `__lead`) for an app's `[data-occasion]`
  rules; `docs/occasions.md` now covers both components.

- d95a0dc: Occasions in `Navbar` — the named openings an app can fill on a marked day
  (a season, a pride week, a national day) without touching layout. `Navbar.Motif` is
  the motif slot at the bar's right edge: one SVG silhouette in `currentColor`,
  32px tall, hidden below 880px, `aria-hidden`; `entry` slides it in once on
  page load and then keeps still. `wash` paints one multiply zone per colour
  behind the bar (flag colours).

  The bar and its parts now carry stable hook classes (`ratio-navbar`,
  `ratio-navbar__brand`, `__links`, `__link`, `__actions`) so an app can style
  an occasion's surface and text from one `[data-occasion]` rule. And
  `data-motion="none"` on `<html>` (or any ancestor) stops every animation and
  transition beneath it — the switch a mourning occasion flips. The recipe is
  in `docs/occasions.md`.

## 2.20.0

### Minor Changes

- 25f0e15: New `Announcement` in `core/` — the band for everything a site needs to _say_
  about an event: a deadline, planned maintenance, a flag at half mast, a death.
  Two forms of one component: `variant="row"` is the one-line notice below the
  navbar, `variant="banner"` the taller announcement above it with a serif
  `Title`. Composed from parts — `Body`, `Title`, an inline `Link` or a pill
  `Action` (one way in, never two), and a `Rule` or `Image` graphic — with
  `onDismiss` rendering the close button while the caller owns the state and
  whatever remembers it, keyed by message. Content-named rather than
  placement-named: with `fluid` it sits just as well at the top of a `Card` or a
  `Drawer`.

  `tone` is `info` / `warning` / `success` / `error` on the Panel and Badge status
  tokens, `neutral` for the quiet linen marking, and `ink` for the mourning band.
  It is a labelled region landmark; nothing is announced unless you pass
  `role="status"`.

- e2639ee: `Navbar` as the first of two sticky rows. Any `<nav>` prop now passes through
  to the root — `aria-label` above all, so a page with a site navbar _and_ a
  section nav has two named landmarks. `Navbar.Link` takes an explicit
  `aria-current` (`"location"` for in-page anchors, where `isCurrent`'s `"page"`
  is wrong) with the same current styling.

  `glass` is now frosted _surface_: a new `--surface-glass` token (the page
  surface at 88%, declared per theme arm) with the backdrop blur, so a sticky
  glass bar is light on a light page and dark inside `dark` / `surface-dark`.
  Previously it was a 12% ink tint meant for dark hero overlays; `overlay glass
dark` keeps that look, a bare `glass` on a light page turns from a dark tint
  to a light frost.

  The utilities the bundled CSS guarantees are now whole scales rather than a
  list of holes: spacing families (`p`/`m`/`gap` × `0`–`16`, `20`–`40`),
  `z-0`–`z-50`, and `sm`/`md`/`lg` display. Documented in `docs/css-exports.md`
  — anything beyond needs the consumer's own Tailwind build.

- b7fc73c: New `SectionNav` in `core/` — the second row of a detail page's navigation: a
  sticky strip of section anchors under the site navbar, mono-uppercase links in
  `--text-subtle` with the section being read lifted to `--text` and marked
  `aria-current="location"`. `top` takes px or any CSS length
  (`"calc(var(--spacing) * 16)"` under an `h-16` navbar) and the row measures
  its own bottom edge for the scroll-spy (`useActiveSection`), re-measured on
  resize. Items are `{ id, title }`; `track: false` keeps a link — say, to a
  registration card in the sticky aside — out of the spy. Lines up with
  `Navbar`'s centered `container`; `fluid` for app shells. Name the landmark.

  `NavList` is deprecated in its favour (forced `LinkComponent`, `top-0` under
  a `z-50` navbar, no current state, no label) and will be removed in 3.0.

- 8009888: Sticky offsets on a fluid rem scale. `AsideLayout.Aside` and `Sidebar` take
  `top` as a px number _or_ a CSS length, so `top="calc(var(--spacing) * 16)"`
  sits exactly under an `h-16` navbar at every viewport width — the root font
  size is a `clamp()`, so any px constant for "the navbar's height" is off by a
  few px somewhere. `Sidebar` keeps its `height: calc(100vh - top)` contract for
  both forms.

  Anchor targets clear sticky chrome the same way: `global.css` now declares
  `:where([id]) { scroll-margin-top: var(--scroll-margin-top, 0px) }`, so setting
  `--scroll-margin-top` once on the page makes every `#id` jump land below the
  header — no per-target `scroll-mt-*` (which `ratio-ui.css` does not ship).
  Zero specificity, so an explicit `scroll-mt-*` still wins.

- 634df99: New `useActiveSection(ids, { offset })` in `hooks/` — scroll-spy that returns
  the id of the section being read: the last one whose element has scrolled up
  to the `offset` line (sticky chrome), the topmost before any has, and the last
  at the bottom of the page so a short final section still gets its turn.
  Positions are read on scroll and resize rather than through an
  IntersectionObserver, which only reports crossings and goes stale after an
  anchor jump or a fast scroll.

  `TableOfContents` now uses it — fixing exactly that stale highlight — and takes
  an `offset` prop for a navbar above the content. Its current link is marked
  `aria-current="location"` (was `true`), the value for in-page anchors.

## 2.19.0

### Minor Changes

- 8474931: New `AsideLayout` layout primitive: content with a sticky companion rail.
  Compose `AsideLayout.Main` with `AsideLayout.Aside` — the aside (a
  registration card, summary, or table of contents) sticks beside the
  content from `lg`, offset for an app header via `top` and sized via
  `width`, and stacks below the content on small screens.
- 3e6a023: DescriptionList gains `variant="facts"` — an editorial key-facts strip with
  mono overline terms above serif values in a bordered grid — and
  `variant="meta"` — compact label/value rows for card asides and summaries.
  The root now also accepts `className` and `testId`. The default look is
  unchanged.
- fd0df5b: Drawer is now a floating sheet: inset from the screen edges with radius,
  border and shadow, a real scrim behind it (new themable `--scrim` token),
  slide transitions, a draggable dismiss handle on top/bottom sheets, and new
  `Drawer.Eyebrow` plus `scrim`/`stackOffset` props for stacked drawers.
  The close button moved into `Drawer.Header`'s row, and slot padding moved
  from the panel into the slots so the body scrolls alone and the footer
  divider runs full-bleed. Breaking detail: a drawer composed without the
  slots gets no default padding anymore — use the slots, or pad the content
  yourself. Full anatomy is documented in the Drawer stories.

  Dialog joins the same family: one shell (surface, hairline border, shared
  `--radius-overlay`/`--shadow-overlay`/`--ease-overlay`/`--scrim` tokens,
  slot padding with a full-bleed footer divider) where a dialog is the
  centered placement — fade + scale entry — and a drawer the edge placement.
  New `Dialog.Header` and `Dialog.Eyebrow` mirror Drawer's; AlertDialog and
  CommandPalette inherit the look.

- ea3cc16: Heading gains a `size` prop (`sm` | `md` | `lg`) that decouples the visual
  scale from the semantic level. Unset keeps the document prose scale from
  `global.css`; set, the heading renders on a compact editorial scale — serif
  at medium weight, tight tracking, margins zeroed — for composed UI such as
  cards, panels, and detail-page headers where the layout owns spacing.

### Patch Changes

- 3c08b91: Internal: Hero, ValueTile, Sidebar, Footer, and Section now build their
  compound exports with `Object.assign` inference instead of a hand-rolled
  `*Component` interface plus cast — matching Heading and DescriptionList.
  No runtime API change; the slot prop interfaces these components use are
  now exported (`HeroSlotProps`, `SectionTitleProps`, `SidebarSlotProps`,
  `ValueTileValueProps`, `ValueTileCaptionProps`, …), and the never
  re-exported `*Component` interfaces are gone.
- 951e5cb: A `data-testid` passed to `Switch`, `NumberField`, `Menu.Link`, `Menu.Button`
  or `Console` was silently dropped: the component set its own `data-testid`
  after spreading caller props, and React removes an attribute set to
  `undefined`. It now comes before the spread, as in most of the library, so
  both routes work. `Heading`, `EmptyState` and `SaveStatus` solved this with a
  conditional spread; they use the same ordering now, so there is one rule.

## 2.18.0

### Minor Changes

- 1ccb5ef: `Drawer` gains `size` and `className`. A left/right drawer was always a
  viewport fraction — around half the page on a desktop — with no way to ask for
  less, so an inspector or activity panel had no shape to fit into.

  `size` takes the same `sm | md | lg | xl` scale as `Dialog` (28 / 32 / 42 /
  56 rem), so a panel is the same width whichever way it arrives on screen. The
  default is `'responsive'`, the original behaviour, so existing drawers are
  untouched. It applies to `left` / `right` drawers; `top` / `bottom` sheets are
  full-width by definition and stay content-sized up to 85vh.

  `className` merges onto the drawer panel, the escape hatch for the cases the
  scale doesn't cover — `Drawer` previously accepted none at all.

  Note that the widths are rem-based and this design system scales rem with the
  viewport (`--font-size-base` is a clamp), so `sm` is 28rem, not a fixed 448px.

- 52e06d4: New `EmptyState` in `core/` — what a list, table or panel shows when it holds
  nothing. Covers the two cases that look alike and read differently: nothing
  created yet (offer the action that fills it), or a filter that matched nothing
  (say so, or the reader concludes the list is broken). `title` is required;
  `icon`, `description` and `action` are optional.

  `size="sm"` is the row inside a list or table, `md` (default) the panel filling
  a card. DOM attributes reach the root, so a filter-driven empty state can carry
  `role="status"`; nothing is announced by default.

- 39a29f6: New `Switch` in `forms/` — the on/off control that takes effect immediately:
  showing detail in a list, turning a notification on. Built on React Aria
  Components, so the selection API is theirs (`isSelected`, `defaultSelected`,
  `onChange`, `isDisabled`, `isReadOnly`) and it is a real `role="switch"`,
  focusable and operable with Space.

  The design system had no such control: `Checkbox` is for values submitted with
  a form, and `ToggleButton` is a button that reads as pressed, not a setting
  that reads as on. Toolbar switches were being built out of `ToggleButton` or
  hand-rolled spans.

  - `size` — the same `sm | md | lg` scale as `Button`. Default `md`.
  - `labelPosition` — `'end'` (default) puts the label after the track, the
    toolbar form; `'start'` puts it first for a settings row, where
    `className="w-full justify-between"` pushes the track to the edge.
  - `description` — a supporting line under the label.

- 69fe499: `NavTree` gains controlled expansion — `expandedKeys`, `defaultExpandedKeys`,
  `onExpandedChange` (after React Aria's Tree) — and a `context` item that names
  the record a branch is scoped to, with an optional close button. Together they
  make the expanding rail: derive `expandedKeys` from the route and a record's
  sections unfold under the list's branch, one at a time, matching the URL. See
  the _Expanding rail_ story. Uncontrolled trees behave as before.

  `.surface-dark` / `.surface-light` are now complete theme contexts (text,
  muted/subtle, borders, cards, brand, status), not just a `--text` flip. For
  that to work the semantic `--color-*` aliases moved to `@theme inline`, so
  `bg-card` compiles to `var(--card)` — a custom property resolves its `var()`
  where it is declared, and the old `:root` alias ignored scoped overrides.
  Palette scales are unchanged. If your own CSS read an alias directly
  (`var(--color-card)`), switch to the token (`var(--card)`). `Footer`'s private
  `.ratio-footer--dark` scope is gone; it uses `surface-dark`.

  Dark-theme `--text-muted` / `--text-subtle` are retuned from Linen steps (tan
  and olive on the cool surface) to low-chroma warm greys — `oklch(0.81 0.012 85)`
  and `oklch(0.69 0.012 85)` — ≥ 5:1 on every dark surface.

  `Users` joins the icon barrel.

- ccf363c: New `SaveStatus` in `core/` — the pill on a surface that saves by itself:
  `idle`, `saving`, `saved` (with the time it landed) or `error`. `error` is in
  the vocabulary because this replaces a Save button, and silence after a failed
  save loses the reader's work.

  The state is the caller's — an app knows when its request resolves, a timer in
  a component doesn't. `labels` replaces the English copy. `role="status"` by
  default. Built on `Chip`, so a scope that re-skins its chips re-skins this too.

- 7948ca5: `Tabs.Item`'s `title` accepts any node, not just a string — so a tab can carry
  a marker beside its label: a count chip, or a dot flagging the section that
  needs attention. Existing string titles are unchanged.

  Two things come with it. `id` is now required when the title isn't a plain
  string, since the title is otherwise what keys the tab and its panel (a node
  would stringify to `[object Object]`); node titles without an `id` fall back
  to their position. And `Tabs.Item` takes `aria-label`, for a title whose
  meaning isn't carried by its text — the dot stays `aria-hidden` and the tab
  spells it out.

- 331cf72: Three additions that let Timeline carry release-notes-style content, plus the
  `Settings` icon in the barrel.

  `Timeline.Item` gains `layout` and `marker`, and `timestamp` becomes optional.
  `layout="inline"` puts the title first with timestamp and actor trailing as
  muted meta — the release-notes voice, where audit logs want the default
  `"stacked"` (when, then what). `marker="ring"` draws a hollow circle instead of
  a filled dot, for items that mark a point in a series rather than report an
  outcome. `icon` still overrides both. Existing items are unchanged.

  `Card` gains `accent`, a left edge stripe in a status color for colour-coding a
  stack of cards by category or severity. It touches only the left border, so it
  composes with `color`, `border`, `borderColor` and `hoverEffect` — on hover the
  stripe holds its color while the other three sides take the hover border.

- 71b3f76: `ToggleButtonGroup` gains `variant="chips"`: the shared track drops away, each
  option becomes its own outlined pill, and the row wraps. That is the
  filter-chip form — a set with no fixed length where any number may be on at
  once — as against the segmented track, which suits a few mutually exclusive
  views seen together. The design sketches use both, and only the segmented one
  existed. The selection API is unchanged; `variant` defaults to `'segmented'`,
  so existing groups are untouched.

  Underneath, the pill chrome moved into `ToggleButton` as two new variants,
  `'segmented'` and `'chip'`, with the `sm | md | lg` size scale the group
  already used. The group rendered React Aria's raw `ToggleButton` and styled it
  inline, which left ratio-ui's own `ToggleButton` unused and diverging; now a
  lone toggle and one inside a group are the same component and cannot drift
  apart. Verified the segmented rendering is pixel-identical before and after.

  `ToggleButton` also gains `size`. It applies to the pill variants; the older
  `default` / `primary` / `outline` keep their own padding and are unchanged.

### Patch Changes

- d63d67e: The standard theme now declares `color-scheme` — `light` on `:root`, `dark` on
  `:root[data-theme='dark'], :root[data-color-scheme='dark']`. It was the one
  theme missing it; `bureau.css` and `theme-template.css` already declare it, and
  the template documents it as part of the theme contract. Without it the browser
  renders native chrome in light mode under the dark theme, which is why
  checkboxes showed up as white boxes on dark surfaces. Scrollbars, date pickers
  and other native controls follow too.

  `Checkbox` swaps `text-(--primary)` for `accent-primary` — `text-*` never
  reached a native checkbox, so the checked state now actually picks up the brand
  color.

## 2.17.3

### Patch Changes

- 76724f7: Fix `NavTree` rows without an `href` rendering as `<a href="#">`.

  `href` is documented as optional — "omit on a branch to make the whole row a collapse toggle" — and a row can legitimately have no destination: a folder that groups pages without being one, a section heading, the empty state in NavTree's own `GroupFilter` story (`{ id: 'empty', title: 'No works match.' }`).

  Two of the three render paths fell back to `href: node.href ?? '#'`: horizontal mode, and vertical leaf rows. Both produced a row that looks like a link, is announced as a link, and on click jumps to the top of the page and pushes a history entry. Reported from a documentation site where every folder-without-a-page in the sidebar read as a dead link.

  Both now render a `<span>` with the same row chrome and `cursor-default`, matching what the icon rail already did. Vertical _branches_ without `href` are unchanged — they were already a `<button aria-expanded>` toggle, which is the right affordance.

  Rows that carry an `href` are untouched, so nothing that navigated before navigates differently.

  Added a `RowsWithoutDestination` story with a play test covering all three shapes: a link row, a toggle branch, and a plain leaf. It fails against the old rendering.

## 2.17.2

### Patch Changes

- e86f86b: Fix `Navbar.Brand`, `Tabs.Item` and `Button.Avatar`/`Button.Label` being `undefined` in React Server Components.

  `Navbar`, `Tabs` and `Button` are `'use client'` modules that attached their compound statics inside that same module. Across the RSC boundary a server component sees a client module's exports as _references_, and a property lookup on a reference yields `undefined` — so `<Navbar>` rendered fine while `<Navbar.Brand>` threw:

  ```
  Element type is invalid: expected a string (for built-in components) or a
  class/function (for composite components) but got: undefined
  ```

  This regressed in 2.9 when the directive was added to these files, and only surfaced at request time on non-prerendered pages — it cost eventuras a 15-day production outage on staging.

  The statics now live in each component's directive-free `index`, attached to a plain local function that renders the client root. Nothing changed about which modules are client components: `Navbar` detects `Navbar.Row` and `Navbar.Collapse` children by identity (`c.type === NavbarRow`), and `Button` does the same for its parts, so moving the presentational parts to server modules would have broken row layout and collapse placement silently.

  The subcomponents are now also available as named exports (`NavbarBrand`, `TabItem`, `ButtonAvatar`, …) for consumers who prefer importing them directly.

  Adds `pnpm check:client-statics`, run as part of `build`, which fails when a built `'use client'` module attaches compound statics to one of its exports. Verified it flags all three offenders in published 2.17.0 and passes on this build.

## 2.17.1

### Patch Changes

- e26daa3: Fix `errors` on the Input family rejecting react-hook-form's `FieldErrors`.

  `InputFieldProps.errors` documented itself as react-hook-form compatible but was typed `{ [key: string]: { message: string } }`, which `formState.errors` from `useForm()` is not assignable to — RHF's `FieldError.message` is optional. Passing it straight through, the way every consumer writes it, failed to compile:

  ```
  Type 'FieldErrors<T>' is not assignable to type '{ [key: string]: { message: string } }'
    Types of property 'message' are incompatible
      Type 'string | undefined' is not assignable to type 'string'
  ```

  The package also carried three disagreeing versions of this type — the public prop was strict while `InputError`, which actually reads the value, already tolerated `undefined` entries. All three now share one exported type:

  ```ts
  export type FieldErrorMap = Record<string, { message?: string } | undefined>;
  ```

  Structural rather than importing RHF, so no dependency on a form library. Pure widening — hand-built error maps that compiled before still compile, and there is no runtime change.

  Added a type-level regression guard (`InputProps.types.test.ts`) that asserts the compatibility against the real RHF types, with `react-hook-form` as a devDependency. The original bug shipped because the compatibility claim lived only in a doc comment; `tsc` now checks it on every build.

## 2.17.0

### Minor Changes

- 95558d3: Type the Input family's props: `InputProps`/`InputFieldProps` now extend
  `InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement>`, so every real DOM
  prop — including `onChange` — is declared and autocompletes, and handler
  parameters infer under `strict` without hand annotations. Existing handlers
  annotated with the narrower element types remain assignable.

  The `[x: string]: any` index signature is kept for backwards compatibility but
  is now `@deprecated`; it will be removed in the next major, at which point prop
  typos stop compiling.

  `TextField` moves from `forwardRef` to React 19 ref-as-prop (required for the
  declared prop types to survive; `PropsWithoutRef` collapses named props into
  the index signature). The public contract is unchanged: `ref?: Ref<HTMLElement>`
  receiving the underlying `<input>`/`<textarea>`.

## 2.16.0

### Minor Changes

- 1fbf082: Two-tone (split) chips: `<Chip split>` renders a segmented key/value pill —
  `<Chip.Key>` (darker, meta voice built in) + `<Chip.Value>` (lighter,
  semibold, family-neutral) sharing one border and radius. Segment colors read
  from new `--chip-key-bg/-fg` and `--chip-value-bg/-fg` tokens, so scopes
  re-skin them like any chip (colored keys, square corners) without extra
  variants.
- 477960f: Make `Footer` composable with a set of building blocks.

  New compound subcomponents let you assemble editorial or compact footers from
  parts instead of hand-writing markup:

  - `Footer.Brand` — logo + wordmark + a serif mission line
  - `Footer.LinkColumn` + `Footer.Link` — titled link stacks; a link can carry a
    `tag` badge or an `external` arrow, and takes an `as` prop for router links
  - `Footer.Publisher` — the imprint block (reuses the `Publisher` shape)
  - `Footer.Newsletter` — frames a label/hint around your own signup form
  - `Footer.Social` + `Footer.Social.Item` — a row of round icon links
  - `Footer.BottomBar` — the thin copyright/legal row, with an optional top rule

  Everything is token-driven; a `dark` footer now re-scopes the text and border
  tokens so blocks stay legible on the deep surface without hardcoded colours.
  `Footer` and `Footer.Classic` are unchanged, so existing footers keep working.

- 442bbc7: Two small primitives for editorial outlines (className-free consumers):

  - `Text` gains `family` (`'sans' | 'serif' | 'mono'`, from the theme's font
    tokens) and `transform` (`'none' | 'uppercase'` — uppercase bundles a modest
    letter-spacing). Together with `size="xs"` + `variant="subtle"` this is the
    small meta/caption voice (type labels, counts) previously only reachable via
    className. Text prop types are now exported from `core/Text`.
  - `Stack` gains `rail` — a `--border-1` hairline down the left edge with a
    matching inset, marking children as one level deeper in a hierarchy
    (outlines, threads, tree levels). Vertical stacks only.
  - `Stack` `align` accepts `'baseline'` — for horizontal stacks pairing text at
    different sizes (a title and its caption), so baselines line up instead of
    boxes.

## 2.15.0

### Minor Changes

- 68a188a: `Heading` now forwards standard DOM and ARIA attributes to the rendered
  element.

  `id`, `style`, `role`, `aria-*`, event handlers and the other HTML heading
  attributes now reach the element, so anchor targets like
  `<Heading as="h2" id={slug}>` work without wrapping the heading in an
  id-bearing element. Spacing props are still compiled to utility classes, and
  `className`/`testId` keep their explicit meaning — spacing keys never leak onto
  the DOM (they are split out with `extractSpacingProps`).

- 71c0a89: Add `InlineCode` and `Divider` core components.

  - `InlineCode` renders a `<code>` pill styled with the shared `--code-*` tokens,
    so inline snippets match `CodeBlock` and stay legible in every theme.
  - `Divider` renders a token-driven thematic break (`--border-2`) rather than a
    fixed grey rule.

  Both ship their own theme-aware CSS that travels with the component import, so
  they work regardless of which CSS entrypoint the app uses.

- 937f5c4: **Behavior change: `global.css` no longer hides the page until a theme is set.**

  The light theme is fully defined on bare `:root`, so a page with no `data-theme`
  is already correctly styled. The previous `html { opacity: 0 }` guard hid it
  anyway until a theme attribute appeared — which meant any consumer who never set
  `data-theme` got a permanently blank white page, with no error. For a design
  system that is the worst possible first-run experience.

  The visibility guard is now **opt-in** and forgiving:

  ```css
  html[data-theme-loading]:not([data-theme]):not([data-color-scheme]) {
    opacity: 0;
  }
  ```

  - Import the CSS and render — the page is visible in the light theme. No
    attribute required.
  - Set `data-theme` for another palette; it can be set late without the page
    ever going blank.
  - Resolving the theme in JS after first paint and want no flash? Set
    `data-theme` in a blocking `<head>` script (correct first paint), or add
    `data-theme-loading` to `<html>` and set `data-theme` once resolved.

  **Migration.** If you already set `data-theme` in a blocking `<head>` script,
  nothing changes. If you relied on the default `opacity: 0` to mask a
  JS-resolved theme applied after paint, add `data-theme-loading` to `<html>` to
  keep the same hide-until-resolved behavior.

- 80cbd81: Add `slugify` and `getTextContent` utilities (`@eventuras/ratio-ui/utils`).

  - `slugify` is the single source of truth for heading anchor ids — the same
    GitHub-flavoured slug used both to id a heading and to build the table of
    contents that links to it, so the two never drift.
  - `getTextContent` flattens a React node tree to plain text, e.g. for slugging
    a heading whose children mix strings and inline elements.

  Together with the existing `TableOfContents` component and `TocHeading` type,
  these let a consumer render an anchored, scroll-spied TOC without re-inventing
  the slug convention.

## 2.14.0

### Minor Changes

- 69c337d: **CodeBlock: inline annotations.**

  `annotations` renders notes directly beneath the line they refer to — validation
  output, review comments, explanations:

  ```tsx
  <CodeBlock
    code={source}
    annotations={[
      {
        line: 8,
        severity: "error",
        code: "circular-ref",
        path: "Event.prerequisite.ref",
        message: "An event cannot be its own prerequisite.",
      },
    ]}
  />
  ```

  Each note takes a `severity` (`error | warning | info | success`, tinted with the
  matching semantic tokens so it follows light/dark), an optional machine-readable
  `code` shown as a pill, and an optional `path` for where it points. `message` is
  a React node rather than an HTML string, so this stays injection-safe like the
  rest of `CodeBlock`.

  Unlike a hover tooltip the notes stay put: long messages get room to wrap, the
  whole set is scannable at a glance, and the text lives in the document — so
  keyboard and screen-reader users reach it, and a screenshot captures it.

  Companion packages that wrap the core `CodeBlock` (e.g.
  `@eventuras/ratio-ui-shiki`) pick this up without any change of their own.

- c4a6a95: **CommandPalette: injection-safe result highlighting (`description` + `highlights`), `descriptionHtml` deprecated.**

  `CommandPaletteItem` now takes a plain-text `description` plus optional
  `highlights` — `[start, end)` character ranges the component wraps in `<mark>`
  itself. No HTML is injected, so search-result excerpts from untrusted content
  are safe by default:

  ```ts
  { id, title, description: 'Streaming logs and audit trails', highlights: [[0, 9]] }
  ```

  Out-of-bounds ranges are clamped and overlapping ones skipped, so a provider
  can hand over raw match offsets without pre-validating them.

  - `descriptionHtml` is **deprecated** — it injects raw HTML via
    `dangerouslySetInnerHTML` and is an XSS vector for untrusted values. It still
    renders (trusted/pre-sanitized content only) but is ignored when
    `description` is set, and will be removed in the next major. Migrate excerpt
    highlighting from an HTML string to `description` + `highlights`.

  This takes raw HTML off CommandPalette's default render path — the library's
  only remaining `dangerouslySetInnerHTML` is now the opt-in, deprecated
  `descriptionHtml` fallback.

### Patch Changes

- ceaeb95: **NavTree: content items require a stable `id`, and content is detected by key presence.**

  - `NavTreeContentItem` now requires `id: string`. With no `href` or string
    `title` to key on, an index-based fallback would remount the (often stateful)
    content — e.g. a `SearchField` filtering its own group loses focus — when
    siblings are filtered or reordered.
  - Content vs. link rows are distinguished by `'content' in node` rather than a
    truthiness check, so a content value of `0`/`''`/`null` is no longer misread
    as a link row.

## 2.13.0

### Minor Changes

- fdee141: **NavTree: `defaultOpen` on branches and `defaultExpandedDepth` on the tree.**

  - `{ title: 'Resources', defaultOpen: true, … }` — one branch starts expanded
    without containing the current page.
  - `defaultExpandedDepth={1}` — every top-level branch starts expanded
    (`Infinity` opens everything).

  Both share the active branch's semantics: the user's toggle wins until
  `currentPath` changes, then the defaults re-assert — and the chevron's first
  click now collapses a branch that's open via a default (the toggle shares the
  derived base).

  `NavTreeItem` is now a union (`NavTreeLinkItem | NavTreeContentItem`):
  regular rows keep a required `title` — the accessible name — while `content`
  items may omit it, so no more placeholder `title: ""`. Mixing `content` with
  row props (`href`, `icon`, `children`, …) is now a type error instead of
  being silently ignored.

  The `LinkComponent` prop type now declares everything NavTree actually passes
  (`style` for the depth indent, `aria-current`, rail `aria-label`/`title`) —
  adapters that only forward `className` silently lose the indent and the
  active/rail semantics, so spread the rest: `({ href, ...rest }) => <Link
to={href} {...rest} />`.

## 2.12.0

### Minor Changes

- e7246c5: **Navbar — composition parts for app headers.**

  The navbar can now be assembled from parts (existing `Brand`/`Content` are
  untouched):

  - **`Navbar.Search`** — a growing, width-capped zone for a search control.
    It's a slot: drop a `SearchField` in from the call site (`core/` can't
    depend on `forms/`).
  - **`Navbar.Links`** + **`Navbar.Link`** — horizontal pill links with `icon`,
    `isCurrent` (tinted pill + `aria-current="page"`), and `LinkComponent`
    injection for SPA routers.
  - **`Navbar.Actions`** — the right-hand cluster (bell, theme, user menu).
  - **`Navbar.Spacer`** — flexible gap.

  - **`Navbar.Row`** — stack rows for the editorial 2-row layout, with
    variants `utility` (slim tinted strip), `brand`, and `nav`. Rows are
    separated by background tone, never borders.

  Root gains **`elevated`** — elevation instead of lines, per the design
  ("baren står på en subtil skygge"): card background and a soft shadow, never
  borders. Centered it's a floating card (rounded from `md`, full-bleed below);
  with **`fluid`** (full-width row for admin consoles) it's a flat app header.

  `Drawer` gains a **`side`** prop (`'left' | 'right' | 'top' | 'bottom'`,
  default `right`) — nav sheets from the left, action sheets from the bottom
  (rounded lip, content-sized up to 85vh), notification trays from the top. Its
  close affordance is now a round ghost `ActionButton` instead of a full
  secondary `Button` pill.

  **`Navbar.Toggle` + `Navbar.Collapse`** own the mobile pattern: a round
  burger button that morphs into an X in place, and a disclosure panel folding
  out under the bar — `aria-expanded`/`aria-controls` and panel ids wired
  automatically (no state at the call site). Pairs are linked by
  `controls`/`id` (default `'menu'`), so a navbar can host several independent
  panels — e.g. a search toggle and a burger — with one open at a time. Panels
  unmount when closed. `Navbar` is now a Client Component (`'use client'`).

  The stories use staged collapse (search needs `lg`, links `md`) so nothing
  wraps awkwardly at mid widths.

  ```tsx
  <Navbar sticky elevated fluid>
    <Navbar.Brand>…logo…</Navbar.Brand>
    <Navbar.Links>
      <Navbar.Link href="/" isCurrent>Dashboard</Navbar.Link>
    </Navbar.Links>
    <Navbar.Search><SearchField size="sm" … /></Navbar.Search>
    <Navbar.Spacer />
    <Navbar.Actions>…bell, user menu…</Navbar.Actions>
  </Navbar>
  ```

- b2998e4: **NavTree: horizontal orientation, accent active marker, and a content slot.**

  - **`orientation="horizontal"`** — the top-level items as a tab row with an
    accent underline on the active item (the navbar nav-row form, per the
    design's navbar spec). Groups flatten and nesting isn't rendered.
  - **Visual change:** the vertical active row now uses the accent (Ochre)
    tint with a 3px accent bar — the same "current" marker as Menu — replacing
    the primary tint.
  - **`NavTreeItem.content`** — render arbitrary JSX as an item (no row
    chrome), e.g. a compact `SearchField` living inside a group and filtering
    its siblings. Composed from the call site; NavTree stays in `core`.
    Hidden in `iconOnly` and `horizontal` modes.

- 58bc0cd: **SearchField & ActionButton — sizes, a real clear button, round variant, and React Aria alignment.**

  `SearchField`:

  - **`size`** — `'sm' | 'md' | 'lg'` (default `md`); `sm` is the compact
    variant for sidebars and toolbars (the "Filter types…" pattern).
  - **The clear button now actually renders** — the docs always claimed one, but
    React Aria only wires a clear button when the field contains a button. It's
    an `ActionButton round` hooked up automatically through React Aria's
    ButtonContext, shown only while the field has content (Escape still clears).
  - More React Aria surface: `onClear`, `name`, `autoFocus`, plus `testId`.
  - **Visual change:** `md`/`lg` now match Button's heights (~38px/~50px) instead
    of the chunky `p-4` + `border-2` form default, so a SearchField sits level
    with buttons in the same toolbar row.
  - New `FilterNavigation` story shows the sidebar pattern: a small SearchField
    live-filtering a `NavTree`.

  `ActionButton`:

  - **Rebuilt on React Aria's `Button`** — unified press handling and RAC
    context participation (which is what powers the SearchField clear button).
    `onPress` and `isDisabled` are available; `onClick`/`disabled` keep working.
  - **`round`** — fully circular chrome for burger/bell buttons and clear-X
    affordances.
  - **The `subtle` look is now the default** (card-toned chrome); the former
    transparent default is available as `variant="ghost"`, and the `subtle`
    variant name is gone (beta). Token-scoped consumers (Console, CodeBlock)
    re-skin via `--action-button-*` and are unaffected.
  - **Fixed: icon + plain-text buttons lost their horizontal padding.** The
    CSS-based icon-only check (`:only-child`) doesn't see text nodes, so
    `<Pause /> Pause` was treated as icon-only and rendered flush. Icon-only
    detection is now element-based; icon-only buttons still stay square.
  - Now a Client Component (`'use client'`), as required by React Aria.

  Also exports `Bell`, `Pause`, and `Play` icons, and the ActionButton stories are consolidated to five scriptorium-themed examples.

- 5d57df5: **SearchField `shortcut` + a generic `useKeyboardShortcut` hook.**

  New in `hooks/`: **`useKeyboardShortcut(combo, handler, options)`** — parses a
  `'mod+k'`-style combo (`mod` = ⌘ on Apple platforms, Ctrl elsewhere), binds a
  global listener, keeps the handler in a ref, SSR-safe. Ships with
  `shortcutLabel(combo)` (platform-correct `⌘K` / `Ctrl+K` text for `Kbd`
  hints) and `isApplePlatform()`. Reusable for command palettes, dialogs, and
  anything shortcut-shaped.

  `SearchField` gains **`shortcut`** as the first consumer: the combo focuses
  the field from anywhere, and a `Kbd` hint with the platform-correct label
  shows inside the field while it's empty and unfocused.

### Patch Changes

- bd4435e: **SearchField: remove the double clear button.** WebKit renders a native
  cancel button on `input[type=search]` next to SearchField's own clear
  `ActionButton`; the native one is now suppressed.

## 2.11.0

### Minor Changes

- 75eb94f: **Menu — refreshed look, sections with selectable options, richer items.**

  **Visual refresh** (no API change needed): rounded, icon-friendly rows on a
  padded panel replace the border-divided full-bleed rows; the default trigger is
  now an outline pill with a circled chevron "cap" that fills, glows, and rotates
  when the menu is open; the header drops its tint and the role chip becomes an
  outline accent badge.

  **New tokens:** `--menu-font-size` (14px) and `--menu-font-weight` (400) drive
  the row typography — absolute px on purpose, so menu chrome doesn't inflate
  with the fluid `--font-size-base`. Override per theme or any ancestor scope.

  **Richer items:**

  - `Menu.Link` / `Menu.Button` accept an **`icon`** (17px leading slot that
    follows hover/current color) and **`variant="danger"`** (error-colored row
    for actions like "Log out").
  - `Menu.Link` accepts **`isCurrent`** — accent bar + tint and
    `aria-current="page"` for the active destination.

  Two new compound parts complete the user-menu pattern (identity header +
  grouped pickers + actions):

  - **`Menu.Section`** — groups items under an optional uppercase eyebrow label.
    Pass `selectionMode="single" | "multiple"` to make the section selectable;
    selection is section-scoped (mirroring React Aria), so one menu can host
    several independent pickers — "View as" and "Language" — alongside plain
    action items. Controlled via `selectedKeys` / `onSelectionChange`
    (`Selection`), with `disallowEmptySelection` and `shouldCloseOnSelect`
    passed through.
  - **`Menu.Option`** — selectable row for such a section; shows a
    primary-colored check mark when selected.
  - **`Menu.Separator`** — a semantic divider between menu regions (announced as
    a separator, not just drawn) — e.g. before a "Log out" action. Wraps React
    Aria's `Separator`.

  ```tsx
  <Menu.Section
    label="Language"
    selectionMode="single"
    disallowEmptySelection
    selectedKeys={language}
    onSelectionChange={setLanguage}
  >
    <Menu.Option id="en">English</Menu.Option>
    <Menu.Option id="nb">Norsk bokmål</Menu.Option>
  </Menu.Section>
  ```

  `Menu` itself also exposes more of React Aria in the same sweep:

  - **`placement`** — where the popover opens (e.g. `'top end'` for a sidebar
    footer menu); previously hardcoded to `'bottom end'`.
  - **`isOpen` / `defaultOpen` / `onOpenChange`** — controlled or uncontrolled
    open state.
  - **`Menu.Option`** accepts `isDisabled` and `textValue` (typeahead text when
    the label isn't a plain string; inferred from string children).

  The `Menu` barrel now also exports its prop types (`MenuProps`,
  `MenuSectionProps`, `MenuOptionProps`, …).

- cbf59aa: **NavTree — hierarchical navigation for sidebars, succeeding `TreeView`.**

  `TreeView` grew into `NavTree` (`core/NavTree`), built for admin-console
  sidebars and docs navigation alike:

  - **Groups with eyebrow labels** — `groups={[{ label: 'Workspace', items }]}`
    renders uppercase section labels between item lists; the ungrouped `items`
    form still works.
  - **Per-item icons** — `icon: <Database size={18} />` renders a leading icon.
  - **Composable labels & adornments** — `title` is a `ReactNode` (compose
    `<Chip.Dot />`, logos, `<Kbd>`), and `trailing` renders a right-aligned
    adornment such as a count `<Chip>` or a live dot. An optional `id` provides
    the list key when `title` isn't a plain string.
  - **Split branch rows** — a branch with an `href` now renders the label as a
    link and the chevron as a separate toggle (replacing the old auto-injected
    "Overview" child link).
  - Active row uses the primary-100/900 tint with `aria-current="page"`, rows
    get visible `focus-visible` rings, and `currentPath` still auto-expands
    ancestors.

  `TreeView` remains as a **deprecated alias** (`tree` maps to `items`) and will
  be removed in a future major:

  ```tsx
  // before
  <TreeView tree={nodes} currentPath={path} />
  // after
  <NavTree items={nodes} currentPath={path} />
  ```

  Also exports a handful of new icons (`LayoutGrid`, `Database`, `ShieldCheck`,
  `ScrollText`, `Telescope`, `FlaskConical`, `Landmark`, `BookOpen`) and adds a
  full-page **Admin Console** demo story (`Pages/Admin Console`) composing
  NavTree, ValueTile, Badge, and Console.

- 10dad8b: **Sidebar — the sticky aside chrome for admin consoles and docs shells.**

  `layout/Sidebar` wraps the pattern previously hand-rolled around every
  `NavTree`: fixed `width` (default 236px), sticky under the app header via
  `top`, right hairline border, and a flex column with slots (same vocabulary as
  `Drawer`):

  - `Sidebar.Header` — pinned top (logo / workspace switcher)
  - `Sidebar.Body` — the scrollable middle
  - `Sidebar.Footer` — pinned bottom behind a hairline

  ```tsx
  <Sidebar width={236} top={62} aria-label="Console">
    <Sidebar.Header>…logo…</Sidebar.Header>
    <Sidebar.Body>
      <NavTree groups={groups} currentPath={path} />
    </Sidebar.Body>
    <Sidebar.Footer>…theme toggle…</Sidebar.Footer>
  </Sidebar>
  ```

  **Icon rail:** `collapsed` (+ `collapsedWidth`, default 64) narrows the sidebar
  with an animated width, and `NavTree` gains **`iconOnly`** — rows collapse to
  centered icons with the title as accessible name and native tooltip, group
  labels become hairlines, and nesting isn't rendered. One consumer-owned state
  drives both.

  Content-agnostic and deliberately thin: hide it on small screens
  (`className="hidden lg:flex"`) and reuse the same nav inside a `Drawer` — the
  stories show the pairing. Also exports `MenuIcon` (burger).

### Patch Changes

- f297c3f: **Tokens: lift `--text-subtle` contrast; fix bureau's muted/subtle.**

  `--text-subtle` (hints, placeholders, timestamps) sat below WCAG AA in both
  modes of the standard theme, and the bureau theme was weaker still — its
  light-mode `--text-muted` also failed AA. All tones now meet AA against both
  the surface and cards while keeping a clear hierarchy (`text` > `muted` >
  `subtle`):

  - Standard light: subtle `neutral-500` → `neutral-600` (~4.0:1 → ~6.7:1)
  - Standard dark: subtle `secondary-700` → `secondary-600` (~2.6:1 → ~4.8:1 on
    cards)
  - Bureau light: muted `#837c6a` → `#5c5644`, subtle `#a79d80` → `#6b6450`
  - Bureau dark: subtle `#837c64` → `#938b75`

  A new `Tokens/Text tones` story shows the three tones on the surface and on a
  card, for judging the hierarchy per theme. Completes the contrast pass started
  with the dark `--text-muted` lift.

## 2.10.0

### Minor Changes

- 95bfa0f: **Button — rebuilt on React Aria, with compound parts for trigger pills.**

  `Button` now uses React Aria's `Button` under the hood for unified
  pointer/keyboard/touch press handling, focus-visible, and pending-state a11y.
  The upgrade is **non-breaking**: the previous props keep working and are marked
  `@deprecated` alongside their successors, so you can migrate at your own pace
  (removed only at the next major):

  - `onClick` → `onPress`
  - `disabled` → `isDisabled`
  - `ariaLabel` → `aria-label`

  `variant` / `size` / `loading` / `icon` / `block` / `className` are unchanged,
  and `buttonStyles` / `buttonSizes` still export as before (so `Link` and
  `SplitButton` are unaffected).

  New compound parts for a trigger pill (e.g. a user/account menu trigger),
  composed on the token-driven Button chrome instead of a hand-copied class
  string:

  - **`Button.Avatar`** — a flush leading avatar that sits concentric with the
    pill's rounded edge.
  - **`Button.Label`** — a truncating label that owns the flex `min-w-0` +
    `truncate` footgun (with an optional `maxWidth`), so long names ellipsize
    instead of blowing the pill out.

  ```tsx
  <Button variant="primary" onPress={openMenu}>
    <Button.Avatar name={user.name} />
    <Button.Label maxWidth="20ch">{user.name}</Button.Label>
  </Button>
  ```

  Note: `Button` is now a Client Component (`'use client'`), as required by React
  Aria — transparent for most apps, but relevant if you relied on it rendering in
  a React Server Component graph.

  Also fixes an `@import` ordering issue in the source `global.css`
  (`@import "./tokens/index.css"` now precedes the `@plugin`/`@source`
  statements) so it's spec-valid and works in strict dev CSS pipelines
  (Vite dev / Storybook).

- b475521: **CodeBlock: pluggable `languageSelector` slot.**

  `CodeBlock` gains an optional `languageSelector` prop — a `ReactNode` rendered in
  the header's right-hand toolbar (alongside copy / wrap / download). The static
  language badge is dropped while a selector is present. Drop in any control and
  wire the selection yourself (you own the state and swap `code` — and `language`,
  which also drives the download filename + MIME):

  - a **`ToggleButtonGroup`** for a couple of languages (e.g. JSON / XML), or
  - a **`Select`** for many (e.g. JavaScript / TypeScript / C# / Python).

  It's a slot rather than a built-in picker so `CodeBlock` stays in the `core`
  layer without depending on `forms` (where `Select` lives) — you compose the
  control at the call site. The selector's clicks are isolated, so interacting
  with it doesn't collapse the block.

  Downloads now map the language label to a real file extension (e.g.
  `TypeScript` → `code.ts`, not `code.typescript`).

  ```tsx
  <CodeBlock
    code={code}
    language={label}
    languageSelector={
      <ToggleButtonGroup
        size="sm"
        aria-label="Language"
        disallowEmptySelection
        selectedKeys={selected}
        onSelectionChange={setSelected}
        options={[
          { value: "json", label: "JSON" },
          { value: "xml", label: "XML" },
        ]}
      />
    }
  />
  ```

- dbf6e22: **Select — refreshed: RAC-aligned API, sizes, and a fixed selection callback.**

  `Select` now mirrors React Aria's selection model and gains a size scale and a
  visual polish.

  - **Fixed:** the selection callback and controlled value never worked — the old
    code passed `value` / `onChange`, which are not React Aria `Select` props
    (they collapsed onto the wrapper's DOM attributes). Selection is now wired
    correctly, so `onSelectionChange` fires and controlled use works.
  - **RAC-aligned props:** `selectedKey` / `defaultSelectedKey` /
    `onSelectionChange`, plus `isDisabled` / `isRequired` / `isInvalid` / `name`.
  - **`size`** — `'sm' | 'md' | 'lg'` (default `md`), same scale as Button.
  - **Visual polish:** a check mark on the selected option, `focus-visible` ring,
    and token-driven chrome throughout.

  Non-breaking: the previous props keep working and are marked `@deprecated`:

  - `value` → `selectedKey`
  - `defaultValue` → `defaultSelectedKey`
  - `disabled` → `isDisabled`
  - `required` → `isRequired`

  ```tsx
  <Select
    label="Discipline"
    size="sm"
    options={[
      { value: "logic", label: "Logic" },
      { value: "ethics", label: "Ethics" },
    ]}
    defaultSelectedKey="logic"
    onSelectionChange={(value) => setField(value)}
  />
  ```

  Note: `Select` is now a Client Component (`'use client'`), as required by React
  Aria.

- 129e6b4: **Tabs — refreshed to a single chrome-less underline style, plus fixes.**

  `Tabs` now has one look: a 2px active underline over a hairline rule, muted
  inactive labels, and unframed panels (content sits directly on the surface).
  The previous filled tab list with framed panels is gone.

  **Visual change (no API change):** if you relied on the old filled look —
  tinted tab fills and the panel's border/background — your tabs will now render
  in the lighter underline style. Props are unchanged.

  ```tsx
  <Tabs>
    <Tabs.Item title="View">…</Tabs.Item>
    <Tabs.Item title="JSON">…</Tabs.Item>
    <Tabs.Item title="XML">…</Tabs.Item>
  </Tabs>
  ```

  Also fixed and refreshed:

  - **Fixed: items wrapped in a fragment rendered as one empty tab.**
    `React.Children.toArray` doesn't flatten `<>…</>`, so
    `<Tabs><>…items…</></Tabs>` produced a single unlabeled tab and no panel.
    Fragments are now unwrapped when collecting `Tabs.Item` children.
  - **Focus is visible again:** tabs and the panel show a `--focus-ring` ring on
    keyboard focus (previously `outline-none` with no replacement).
  - **`Tabs.Item` accepts `isDisabled`** — a disabled tab is skipped by pointer
    and keyboard.
  - `Tabs` is now a Client Component (`'use client'`), as required by React Aria,
    and `className` applies to the tabs root instead of an extra wrapper `<div>`.

- ac4efb0: **ToggleButtonGroup — rebuilt on React Aria, with a segmented look and multi-select.**

  `ToggleButtonGroup` now wraps React Aria's `ToggleButtonGroup` under the hood,
  so it gains real group keyboard navigation, focus management, and RAC's full
  selection model:

  - **Multiple selection** — `selectionMode="multiple"` lets several segments be
    active at once (compact filters).
  - **Empty selection** — clearing the last active segment is allowed by default;
    pass `disallowEmptySelection` for radio-style "exactly one active".
  - **RAC selection API** — `selectedKeys` / `defaultSelectedKeys` /
    `onSelectionChange(Set<Key>)`, controlled or uncontrolled.
  - **`size`** (`'sm' | 'md' | 'lg'`, same scale as Button) and **`fullWidth`**.
  - Per-option `title` (tooltip) and `isDisabled`; `label` widened to `ReactNode`.

  The upgrade is **non-breaking** for props — the previous scalar API keeps
  working and is marked `@deprecated`:

  - `value` → `selectedKeys` (single mode)
  - `onChange(value | null)` → `onSelectionChange(Set<Key>)`

  **Visual refresh:** the group is now a single pill track with a filled active
  segment (iOS-style), replacing the previous connected-border look.

  ```tsx
  // Multi-select filter with counts
  <ToggleButtonGroup
    selectionMode="multiple"
    options={[
      { value: "open", label: "Open", count: 12 },
      { value: "closed", label: "Closed", count: 4 },
    ]}
  />
  ```

  Note: `ToggleButtonGroup` is now a Client Component (`'use client'`), as
  required by React Aria.

### Patch Changes

- 30211db: **Dark theme: lift `--text-muted` contrast.**

  In the standard dark theme, `--text-muted` sat right on the WCAG AA floor over
  cards and tinted tracks (~4.8:1). It's now a step lighter.

- 42fb98e: **ToggleButtonGroup: don't fire the deprecated `onChange` in multiple mode.**

  The deprecated scalar `onChange(value | null)` callback can only represent a
  single selection, but it was invoked in `selectionMode="multiple"` too — where
  it reported just the first key in the set, misrepresenting the selection. It now
  fires only in single mode; multi-select consumers should use `onSelectionChange`
  (the `Set<Key>` callback).

- 4e87887: **Tree: `density` prop renamed to `size`.**

  For one sizing vocabulary across the design system (matching Button, Avatar, and
  ToggleButtonGroup), `Tree`'s `density` prop is now `size` on the `sm | md | lg`
  scale:

  - `density="comfortable"` → `size="md"` (default)
  - `density="compact"` → `size="sm"` (now tighter than before)
  - new `size="lg"` — roomier rows

  `Tree` is pre-1.0, so this is a direct rename with no deprecation shim.

## 2.9.0

### Minor Changes

- b225ffa: Two weeks of delivery, rolled into one minor release.

  **New — `Tree` (beta):** an accessible, sortable hierarchy at `@eventuras/ratio-ui/tree` (new `./tree` entrypoint). Built on React Aria's `Tree`: expand/collapse and keyboard navigation, single/multiple selection with optional checkboxes, and opt-in drag-to-reorder / drop-to-reparent (pointer _and_ keyboard). Expansion and selection are controllable (`expandedKeys`/`onExpandedChange`, `selectedKeys`/`onSelectionChange`), rows render via `renderNode(node, state)`, and a headless `useSortableTree` hook exposes the state + drag-and-drop wiring for custom shells. It's the interactive sibling to `TreeView` (navigation) and `DataTree` (read-only data). Also adds the `GripVertical`, `Folder`, `FolderOpen`, and `Tag` icons.

  **New — copy-to-clipboard family:**

  - `CopyButton`, `CopyLabel`, and `CopyStateIcon` at `@eventuras/ratio-ui/core` — a copy button, an inline copyable label, and the shared idle/copied state icon.
  - `useCopyToClipboard` hook, exported via `@eventuras/ratio-ui/hooks`.
  - `showCopyToClipboard` option on `TextField` (forms).
  - `animate-pop` motion token for the copy-success feedback.
  - `CodeBlock`'s copy action now uses the shared hook.

  **Licensing:** the package is now licensed under **MPL-2.0**, with SPDX headers added across source files.

## 2.8.0

### Minor Changes

- 1ed318e: Add dormant `bureau` theme tokens (palette, radii, font-family tokens) for light and dark. Activated via `data-theme="bureau"` + `data-color-scheme`; no change to existing themes. Chrome utilities and components follow in later PRs.
- d6a16a9: Make Button shadow and press feedback themeable via generic tokens, alongside the existing `--button-radius`. New `--button-shadow`, `--button-shadow-active`, and `--button-transform-active` tokens (defaults preserve the standard look: no shadow, grow-on-press) let any theme reskin button chrome without touching the component. Button's press feedback now reads `--button-transform-active` instead of a hardcoded `active:scale` utility. The bureau theme uses these for a hard offset shadow (ink-coloured, reduced alpha) plus a press-down on `:active`. Button token defaults live in `tokens/button.css` (mirroring `tokens/chip.css`); the consuming rules in `core/Button/Button.css`.
- c104ddf: Make Button corner radius themeable via a `--button-radius` token (default `9999px`, the existing pill shape — no visual change to the standard theme). Mirrors the existing `--chip-radius` knob, so named themes can reshape buttons through tokens instead of overriding hardcoded utilities. The bureau theme uses it to square its buttons.
- feb08fa: Make Card shadow elevation themeable via `--card-shadow-xs`/`-sm`/`-md` tokens. Defaults mirror the previous Tailwind shadows exactly (no change to the standard theme), and Card now carries a stable `.ratio-card` hook. The bureau theme uses these to give cards its hard offset shadow.
- 0a5b7b4: Add `CodeBlock` (beta) — a code/JSON/XML surface that frames raw text with a language badge, optional filename, and a toolbar (copy, word-wrap toggle, download), plus collapse and "show more". It deliberately does not highlight or format: pass raw `code`, and optionally per-line `highlightedLines` from any highlighter (Shiki/Prism/highlight.js) — the gutter stays outside the highlighted content, so it's highlighter-agnostic and wrap-safe. Surface uses new `--code-*` tokens that follow the theme. The toolbar reuses `ActionButton` re-skinned via its tokens.
- ad7d4d2: Document custom theme authoring. Consumers can define their own palette (colors, rounding, fonts, …) by overriding the documented token contract under a `data-theme` selector — same mechanism as the built-in `bureau` theme. Adds `docs/authoring-themes.md` (token contract + guide) and a copy-paste `tokens/theme-template.css` starting point.
- be1774a: Add `DataTree` — a generic, recursive term/value renderer for nested data (config objects, API payloads, FHIR resources, …). It owns layout, indentation, dividers and optional collapsing; the caller pre-renders every leaf value, so the component stays domain-agnostic. Collapsing uses native `<details>`, so it renders as a server component with no client state. Supports three node shapes (leaf / group / empty em-dash), an `accentRule` ochre rule, `rowDividers`, and container-query stacking. Imported from `@eventuras/ratio-ui/core/DataTree`.

## 2.7.0

### Minor Changes

- 0b2432a: Add `FileUpload` form component (beta): drag-and-drop, image previews, upload progress and optional folder picking, built on react-aria-components `DropZone` + `FileTrigger`.

## 2.6.0

### Minor Changes

- 7ccc38e: `Table` and its subcomponents now extend their native HTML attribute types — `Table`, `Table.Header`, `Table.Body`, `Table.Foot`, `Table.Row`, `Table.HeadCell`, `Table.Cell`, `Table.Caption` all forward the rest of their props (`colSpan`/`rowSpan`, `scope`, `onClick`, `aria-*`, `data-*`, …) to the underlying element. Adds two new subcomponents: `Table.Foot` (`<tfoot>`) and `Table.Caption` (`<caption>`).

## 2.5.0

### Minor Changes

- 4939c3e: Add `<ActionButton>` at `@eventuras/ratio-ui/core/ActionButton` — a compact chrome button for toolbars, close affordances, table-row actions, and other dense surfaces. Sibling to `Button` for cases where a labelled `Button` would be too loud. Composes via `children` so the same component covers icon-only, icon + text, and text-only buttons; `ariaLabel` is the screen-reader name for icon-only usage. Variants `subtle` and `solid` on top of a transparent bordered default. Colors and radius come from CSS tokens (`--action-button-bg/-fg/-border/-radius`, hover variants) so themed containers can re-skin locally without forking. Tokens live in `tokens/action-button.css`.
- 3b307db: Fix `<Chip>` variants. The previous `outline` and `filled` variants used `bg-current` to inherit a parent's `color` for tinting — but Chip's own `text-(--chip-fg)` override resolved `currentColor` to the chip's own text color, making `filled` chips render as muted bg + muted text (invisible label) and `outline` chips render as gray instead of tinted. Simplified to two token-driven variants: `subtle` (default — filled background via `--chip-bg`) and `outline` (transparent background, `--chip-border` outline). To tint chips per status, wrap in a container that overrides `--chip-bg/-fg/-border` with the semantic palette. The `filled` variant is removed; consumers wanting a solid-color chip override `--chip-bg` directly.
- c970894: Add `<Chip>` at `@eventuras/ratio-ui/core/Chip` — a theme-scope-aware tag primitive that reads colors and radius from CSS tokens (`--chip-bg/-fg/-border/-on-solid/-radius`), so any ancestor can re-skin chips locally without forking. Sibling to `Badge` (which carries semantic status); Chip is a neutral primitive that adopts its surrounding palette. Composes freely — use `<Chip.Dot/>` for the conventional `currentColor` dot, or place any icon before/after the label. Variants: `subtle` (default), `outline`, `filled` — outline uses the shared `--alpha-2` token for its background wash. Tokens live in `tokens/chip.css`.
- 23402a4: Add `<Console>` at `@eventuras/ratio-ui/console` — a themable presentational log/event console (light / dark / retro CRT) with sticky title bar, severity-tagged rows, sticky time-bucket groups, controlled inline expand for detail payloads, and container-query responsiveness that collapses columns based on the console's own width.

  Final piece of the chip/button/indicator stack: composes `Chip` for the env tag and severity badge, `LiveIndicator` for the live-tail status, and `ActionButton` for chrome buttons. Themed containers re-skin those primitives via local CSS-variable overrides — no per-theme rules per primitive.

  Pure presentation: consumers own data, expansion, pause/play, filter selections, and scroll. Use for streaming logs, business-event feeds, audit trails, liveblogs. Lives as its own top-level folder (like `toast/`) to give room for upcoming logic helpers (auto-scroll, stream adapters, filter utilities) without crowding `core/`.

  Also adds `tokens/retro.css` with the shared retro palette (used by `Console`'s `--theme-retro`, available to any future component wanting the CRT aesthetic) and `--debug-*` status tokens.

- c3aa762: Add `<LiveIndicator>` at `@eventuras/ratio-ui/core/LiveIndicator` — a pulsing dot + status label. Use for connection status (WebSocket, SignalR, SSE), recording UI, polling monitors, or any "is this happening right now?" affordance. `children` is required so consumers always wire their own (typically translated) label; no English defaults that might leak through missed i18n. Dot color reads from `--live-indicator-dot` (defaults to `--success-solid`); chip chrome is set locally so the page's `--chip-*` defaults stay untouched. Re-skin per status (amber "reconnecting", red "error") via wrapper token overrides. Respects `prefers-reduced-motion`.

  Also extends `Chip.Dot` with a `pulse` prop so the expanding-ring animation is available to any chip composition — `LiveIndicator` is now a thin wrapper around `<Chip><Chip.Dot pulse/>…</Chip>`. The keyframe lives in a small `Chip.css` and uses `currentColor`, so the pulse follows whatever color the dot inherits.

## 2.4.0

### Minor Changes

- 0457941: Add `<ErrorBoundary>` at `@eventuras/ratio-ui/core/ErrorBoundary` for isolating render-time errors in a sub-tree. See the component README for usage.

## 2.3.0

### Minor Changes

- 3b1c4fb: Add `Accordion` compound component (beta) wrapping native `<details>`/`<summary>`. Exposes `Accordion`, `Accordion.Item`, `Accordion.Summary`, `Accordion.Content`. Items support the HTML `name` attribute for exclusive (single-open) grouping. Content fades in via `@starting-style` when opened. No `'use client'` required — works in server components.

## 2.2.0

### Minor Changes

- 991b508: Add `Avatar` — circular user-avatar component with serif italic initials over a primary-tinted radial gradient. Pass `src` to render a profile image; the browser handles the load. The component does not silently fall back to the initials on broken images — pass URLs you've already verified, or skip `src` and rely on the initials.

  ```tsx
  <Avatar name="Leo Losen" />                  // initials "ll" auto-derived
  <Avatar name="Ola" initials="o" size="sm" /> // manual override + small
  <Avatar name="Ada Lovelace" src="/me.jpg" size="lg" /> // image + lg
  ```

  Three sizes — `sm` (30px) for navbar trigger pills, `md` (40px) default, `lg` (44px) for the identity header inside user-menu dropdowns. Initials auto-derive from `name` (first letter of first + last word, lowercased; first two letters for a single-word name) with a manual `initials` override for edge cases.

  The radial gradient uses different primary-mix percentages per theme (25/12 in light, 10/4 in dark) so the avatar reads as lighter against a light page and noticeably darker against the dark surface. Initial text uses `text-primary-800 dark:text-primary-200` for strong contrast in either mode.

  When `src` is set the wrapper carries `role="img"` plus an accessible name from `name` (or the new `ariaLabel` override) so screen readers announce something meaningful even if the image element itself ends up empty.

- b399eb5: Add `Menu.Header` (beta) — identity block for the top of a user-menu dropdown. Composes a leading node (typically `<Avatar>`) with three meta slots — `Menu.Header.Name`, `Menu.Header.Email`, `Menu.Header.Role` — over a primary-tinted background separated from the menu items by a hairline border.

  ```tsx
  import { Avatar } from '@eventuras/ratio-ui/core/Avatar';

  <Menu>
    <Menu.Trigger>...</Menu.Trigger>
    <Menu.Header>
      <Avatar name="Leo Losen" size="lg" />
      <Menu.Header.Name>Leo Losen</Menu.Header.Name>
      <Menu.Header.Email>leo@losen.com</Menu.Header.Email>
      <Menu.Header.Role>Admin</Menu.Header.Role>
    </Menu.Header>
    <Menu.Link href="/user">My profile</Menu.Link>
    <Menu.Button id="logout" onClick={...}>Log out</Menu.Button>
  </Menu>
  ```

  The component walks its children and groups the meta slots into a flex column to the right of any non-meta children, so consumers write the natural reading order without wrapping the meta column themselves.

  Marked `@beta` in JSDoc — the prop shape, slot contract, and visual treatment may evolve before release. Additive only: existing `Menu` callers are unaffected.

### Patch Changes

- 745a994: Address review feedback on `Avatar`:
  - **Falls back to initials on image load failure** — instead of leaving the browser's default broken-image indicator over the badge, `Avatar` now hides the `<img>` when `onError` fires and reveals the initials underneath. Tracks the failed URL so swapping `src` to a new value re-shows the image without resetting state via an effect.
  - **Initials-only avatars are now labelled** — when no `src` is provided, the wrapper still gets `role="img"` + `aria-label={name}`, so an avatar-only button or link is announced with the user's full name instead of just the visible initials (e.g. "ll").
  - **Initials text uses the semantic `--text` token** — replaces the hardcoded `text-primary-800 dark:text-primary-200` so the avatar adapts to consumers that swap the text color independently of the primary scale.
  - **Storybook no longer makes a real failing network request** — the broken-image story uses an invalid `data:` URL so the failure is synchronous and offline; renamed to `FallsBackToInitialsOnError` to reflect the new behaviour.

## 2.1.0

### Minor Changes

- 2842f02: Give `Container` a responsive default horizontal padding (`px-3 sm:px-4 lg:px-6`) so content stops running edge-to-edge on narrow viewports. Consumers that need a different value or none at all can override via `padding` or `paddingX` (any of those, including `paddingX="none"`, suppresses the default).

  Before: at viewport widths below the configured `size`, content rendered flush against the screen edge — visually broken on mobile across most apps that compose with `Container`.

  After: 12px / 16px / 24px horizontal breathing room kicks in by default. Matches the convention used by Tailwind's `container` utility, MUI, and Chakra.

## 2.0.0

### Major Changes

- b2073e2: **Breaking:** Redesign `Card` props around composable token props. The `variant` prop is gone, along with the `outline`, `wide`, and `tile` flavors. Surface, border, padding, radius, and shadow are now set independently using the same token props the rest of the library uses.

  ### Migration

  | Before                                           | After                                                                                                                                                                   |
  | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `<Card variant="default">`                       | `<Card>`                                                                                                                                                                |
  | `<Card variant="outline">`                       | `<Card transparent border>`                                                                                                                                             |
  | `<Card variant="transparent">`                   | `<Card transparent>`                                                                                                                                                    |
  | `<Card variant="tile">`                          | `<Card padding="lg" radius="lg" shadow="none">`                                                                                                                         |
  | `<Card variant="wide" backgroundImageUrl={…} />` | `<Card backgroundImageUrl={…} className="min-h-[33vh] mx-auto" radius="lg" border="none" shadow="none" />` (or use `Hero`, which now also accepts `backgroundImageUrl`) |

  ### What changed
  - `variant` removed. Use `transparent?: boolean` for the unfilled surface, and the existing `color`, `border`, `radius`, `padding`, and `shadow` props for everything else.
  - `BorderProps.border` accepts a new `'none'` string variant in addition to `false` / `true` / `'default'` / `'strong'` / `'subtle'`.
  - New `shadow?: 'none' | 'xs' | 'sm' | 'md'` prop. Default is `'xs'` for filled cards, `'none'` for transparent cards.
  - Default `padding` is `'md'`, default `radius` is `'xl'`. Border defaults to on for filled cards, off for transparent ones.
  - The `Hero` block now accepts `backgroundImageUrl` and `style`, covering most cases that previously reached for `<Card variant="wide">`.

- 212c407: Refactor `Dialog` to a compound API.

  The `title` prop is removed. Use `<Dialog.Heading>` instead, and the new `<Dialog.Content>` / `<Dialog.Footer>` slots when you need structured layout.

  **Before:**

  ```tsx
  <Dialog isOpen={open} onClose={close} title="Edit product">
    <Form>{/* … */}</Form>
    <div className="flex gap-2">
      <Button type="submit">Save</Button>
      <Button variant="secondary" onClick={close}>
        Cancel
      </Button>
    </div>
  </Dialog>
  ```

  **After:**

  ```tsx
  <Dialog isOpen={open} onClose={close}>
    <Dialog.Heading>Edit product</Dialog.Heading>
    <Dialog.Content>
      <Form>{/* … */}</Form>
    </Dialog.Content>
    <Dialog.Footer>
      <Button variant="secondary" onClick={close}>
        Cancel
      </Button>
      <Button type="submit">Save</Button>
    </Dialog.Footer>
  </Dialog>
  ```

  Also adds an optional `role` prop (`'dialog' | 'alertdialog'`) so prompts that interrupt the user can opt into the correct ARIA role. A higher-level `AlertDialog` wrapper that builds on this primitive will follow in a separate release.

- 4df1e9b: Rename `Drawer`/`FileDrawer` `onCancel` prop to `onClose` for consistency with `Dialog` and `AlertDialog`.

  ```tsx
  // Before
  <Drawer isOpen={open} onCancel={close}>...</Drawer>
  <FileDrawer isOpen={open} onCancel={close} ... />

  // After
  <Drawer isOpen={open} onClose={close}>...</Drawer>
  <FileDrawer isOpen={open} onClose={close} ... />
  ```

  `AlertDialog`'s `onCancel` is intentionally kept — it represents a distinct user action ("clicked Cancel") separate from `onClose` ("dialog dismissed for any reason"). On `Drawer`/`FileDrawer` the two semantics were always conflated, so the rename loses no information.

  All internal callsites in `apps/web` and `apps/historia` have been migrated.

- 67da869: Migrate `Drawer` to React Aria Components' `ModalOverlay`/`Modal`/`Dialog` stack and drop the now-orphaned `Portal` primitive.

  ### Drawer

  The hand-rolled overlay (custom `<Portal>` + manual `id="backdrop"` + leaking `addEventListener` without cleanup + no focus management) is replaced with RAC's high-level primitives. Visual output is unchanged. The drawer now ships with:
  - **Focus trap** — Tab cycles within the drawer.
  - **Focus restoration** — focus returns to the trigger when the drawer closes.
  - **Scroll lock** — body no longer scrolls under the open drawer.
  - **Structured dismissal controls** — new `isDismissable` and `isKeyboardDismissDisabled` props with sensible defaults (true/false).

  #### Breaking change: `onSave` prop removed

  `Drawer` previously accepted an `onSave?: () => void` prop, but it was never wired to anything inside the component (no save button rendered, no callback invoked). It was effectively dead code. The single internal caller (`OrderActionsMenu`) passed it as a duplicate of `onCancel` — fixed up in the same migration.

  If you have a save button inside your drawer, render it yourself in `<Drawer.Footer>` as you would any other action.

  #### New `Drawer.Heading` subcomponent

  `<Drawer.Heading>` renders a `<Heading slot="title">` so the drawer's accessible name is auto-wired via `aria-labelledby`. This is the recommended way to title a drawer:

  ```tsx
  <Drawer isOpen={open} onCancel={close}>
    <Drawer.Header>
      <Drawer.Heading>Edit user</Drawer.Heading>
    </Drawer.Header>
    <Drawer.Body>...</Drawer.Body>
    <Drawer.Footer>...</Drawer.Footer>
  </Drawer>
  ```

  `Drawer.Header` is unchanged — it remains the layout slot at the top of the drawer (where you put the heading, breadcrumbs, action buttons, etc.). Existing drawers without `Drawer.Heading` still render correctly but will emit an RAC a11y warning until migrated.

  ### Portal removed

  `@eventuras/ratio-ui/layout/Portal` had a single internal caller (`Drawer`), which no longer needs it. The component was a thin wrapper around `ReactDOM.createPortal` with a leaking event-listener pattern; consumers who need raw portal behavior should use `react-dom`'s `createPortal` directly.

- 9e1c5e9: Refactor `Footer` to a thin shell + `Footer.Classic` backward-compat wrapper.

  `Footer` is now a shell that renders the standard `<footer>` element with bg, padding, and a `Container` — anything goes inside. The pre-2.0 fixed layout (siteTitle + publisher block on the left, children on the right via `md:flex`) lives on as `Footer.Classic` for callers that want it.

  ```tsx
  // Before
  <Footer siteTitle={site.name} publisher={site.publisher}>
    <List>...</List>
  </Footer>

  // After (no behavior change — just renamed)
  <Footer.Classic siteTitle={site.name} publisher={site.publisher}>
    <List>...</List>
  </Footer.Classic>

  // New: shell mode for fully custom layouts
  <Footer dark>
    <YourCustomFooterContent />
  </Footer>
  ```

  This is a structural change — no UI difference for existing call sites — that opens up the `Footer` namespace for additive subcomponents (`Footer.Brand`, `Footer.Content`, `Footer.Publisher`, …) in a future minor release. We didn't ship them now to avoid locking in a design before a real layout need surfaces.

  The four `apps/web` layouts, `apps/historia`'s Footer, and the ratio-ui Page story have all been migrated to `Footer.Classic` (mechanical rename, no behavior change).

- 47dc304: Replace the brand palette with **Linseed Blue / Linen / Ochre** — a quieter, naturmaling-inspired identity that sits closer to the editorial knowledge-platform voice the system is moving toward.

  | Token                 | Before          | After                                              |
  | --------------------- | --------------- | -------------------------------------------------- |
  | `--color-primary-*`   | Ocean Teal      | **Linseed Blue** — chalky pigment, "linoljemaling" |
  | `--color-secondary-*` | Sunny Yellow    | **Linen** — warm off-white, low-chroma cream       |
  | `--color-accent-*`    | Warm Terracotta | **Ochre** — warm clay-yellow                       |

  ### Semantic tokens — what changed

  The mapping from scales to semantic tokens shifts to match how the new palette wants to be used:
  - `--primary` now resolves to `--color-primary-600` (Linseed-600 — AAA contrast on Linen for links/CTAs)
  - `--secondary` resolves to `--color-secondary-200` (Linen-200 — the page surface itself)
  - `--accent` resolves to `--color-accent-700` (Ochre-700 — the warm note, sparingly used)
  - `--text-light` now uses `--color-secondary-100` (warm Linen) instead of cold `--color-neutral-50`
  - `--text-on-primary` and `--text-on-accent` use `--color-secondary-100` for the same reason

  ### New: `--surface` token

  Pages are no longer pure white. A new `--surface` token (`--color-secondary-200` light / `--color-primary-950` dark) is set on `html { background }` so every consumer gets the warm Linen ground in light mode and a deep Linseed-blue ground in dark mode — same DNA, different gravity. Exposed as the `bg-surface` Tailwind utility.

  ### Dark mode

  Anchors lift one step lighter to glow on the dark surface (primary 600→400, accent 700→300). Text stays in the **Linen** family rather than the cold Neutral one — `--text` is `--color-secondary-200` instead of `--color-neutral-50`. Cards lift from the Linseed-950 surface with a pinned `oklch(0.220 0.040 232)` instead of `rgb(0 0 0 / 0.5)`.

  ### Borders

  `--border-1` and `--border-2` now derive from the Linen scale in light mode (Linen-300 / Linen-400) and the Linseed scale in dark mode (Linseed-800 / Linseed-700). Both palettes give borders that belong to their surface rather than fighting it.

  ### What this means for consumers
  - Components using `--color-primary-*`, `--color-secondary-*`, `--color-accent-*` Tailwind utilities (`bg-primary-500`, `text-accent-700`, etc.) keep working — only the actual colors change.
  - Anything using semantic tokens (`var(--primary)`, `bg-primary`, `text-accent`) automatically picks up the new look.
  - Apps that hardcoded the old hex colors anywhere (rare) will need to update.
  - The decorative `body::before` animated gradient in `global.css` is now palette-aware — its rgba values are replaced with `oklch()` stops drawn from the Linseed/Linen/Ochre scales, and its `background-color` references `var(--surface)`. Same effect, but the colors track the active palette instead of being frozen to the old Mediterranean tones.

- c403912: **Breaking:** Replace the `Menu` `menuLabel: string` prop with a `Menu.Trigger` compound subcomponent. The previous API forced a single hardcoded pill-shaped trigger; the new slot lets consumers compose any content (avatar + name, icon-only, custom layouts) and override styling via `className`.

  ```tsx
  // Before
  <Menu menuLabel={user.name}>
    <Menu.Link href="/profile">Profile</Menu.Link>
  </Menu>

  // After
  <Menu>
    <Menu.Trigger>
      {user.name}
      <Menu.Chevron />
    </Menu.Trigger>
    <Menu.Link href="/profile">Profile</Menu.Link>
  </Menu>
  ```

  `Menu.Trigger` keeps the previous default styling (rounded-full primary pill) so flat string migrations stay visually identical — the chevron now ships as `Menu.Chevron` so consumers building avatar/icon triggers can omit it.

  This is the only structural change to `Menu` in this release. Future additions (`Menu.Header`, `Menu.Section`, item icon/badge slots, danger variant) will be additive and ship in a later release without further breaking changes.

- 3522c1e: Container: redesign API around layout tokens
  - Add `size` prop (`'sm' | 'md' | 'lg' | 'xl' | 'full'`) with default `'lg'`
    for explicit max-width control. Replaces Tailwind's `container` class.
  - Adopt the same composable token API as `Card`: `SpacingProps`,
    `BorderProps`, `color`, polymorphic `as`.
  - Remove hardcoded `px-3 pb-18`. Container no longer applies any
    default padding — use `paddingX` / `paddingY` (or wrap in a `Section`)
    when you need it.
  - Container only auto-centers (`mx-auto`) when no `margin`/`marginX` is
    set, so explicit horizontal margins now work as expected.

  Also: refresh the fluid spacing scale (`--space-*`) with a tighter,
  more geometric ramp (base `s` ≈ 14→16px, `xs` ≈ 11→12px) so `xs` is
  visibly smaller than the base step. Adds Utopia "one-up" pairs and the
  `--space-s-l` custom pair (also available for callers).

  Migration:
  - Pages relying on the previous bottom padding should add `paddingBottom`
    (e.g. `paddingBottom="lg"`) or wrap content in a `Section`. Likewise,
    pages that depended on the previous horizontal `px-3` should add
    `paddingX` explicitly.
  - Custom widths previously achieved via `className="w-full"` should use
    `size="full"` instead.
  - The spacing scale is slightly smaller across the board; review tight
    layouts that depended on exact pixel values from the old scale.

- 2382fb5: **Breaking:** Remove the always-on animated gradient background that `body::before` and `body::after` painted across every consumer of `global.css`. The body now uses a flat `background-color: var(--surface)` only, matching the canonical design reference.

  The animated layer had compounding structural costs — `position: fixed` blobs that mid-animation escaped `overflow: hidden` rounded corners, percentage-radius `circle` gradients that silently dropped, Tailwind v4's color-mix polyfill stripping the gradient on certain pipelines, and `> * { position: relative; z-index: 1 }` mutating the positioning context of every direct child. The earlier rescue attempt (PR #1396, opt-in `.surface-animated` utility) was closed without merging because the same overflow/scroll and isolation problems resurfaced.

  The static surface tokens already give consumers the warm Linen-200 / primary-950 ground we wanted from the gradient. Apps that still want decorative drift can build it as a per-block opt-in pattern that doesn't touch consumer positioning.

- 5775e95: Remove deprecated APIs ahead of the 2.0 cut.

  **`InputLabel`** — removed. Use `Label` instead. The export was a deprecated re-alias that has lived alongside `Label` since the form-field rewrite.

  **`Navbar` legacy shorthand props** — `title`, `titleHref`, and `LinkComponent` are removed. Use the compound `<Navbar.Brand>` slot instead, which lets you pick your own link element (Next `<Link>`, plain `<a>`, etc.) and gives full control over markup and styling:

  ```tsx
  // Before
  <Navbar title="My App" titleHref="/" LinkComponent={Link}>
    {children}
  </Navbar>

  // After
  <Navbar>
    <Navbar.Brand>
      <Link href="/" className="text-lg tracking-tight whitespace-nowrap no-underline">
        My App
      </Link>
    </Navbar.Brand>
    <Navbar.Content className="justify-end">{children}</Navbar.Content>
  </Navbar>
  ```

  The four internal callsites (`apps/dev-docs`, `apps/idem-admin`, `apps/historia`, ratio-ui's own `Page` story) have been migrated.

- 5220555: Replace per-component `onDark` / `bgDark` props with a CSS-variable-based surface token system.

  ### Why

  Five components (`Heading`, `Button`, `Link`, `Navbar`, plus a few more transitively) had ad-hoc boolean props for "I am rendered on a dark surface, use light text". This required prop-drilling on every child of a hero/navbar/footer, was easy to forget, and produced inconsistent naming (`onDark` on three components, `bgDark` on `Navbar`).

  The new approach uses CSS cascade: a parent declares the surface tone with one className, and any component inside automatically reads the right text color via `var(--text)`.

  ### New API

  ```tsx
  // Before
  <Section style={heroBg}>
    <Heading onDark>Find knowledge</Heading>
    <Link variant="button-primary" onDark>Get started</Link>
  </Section>

  <Navbar bgDark overlay glass>
    ...
  </Navbar>

  // After
  <Section style={heroBg} className="surface-dark">
    <Heading>Find knowledge</Heading>
    <Link variant="button-primary">Get started</Link>
  </Section>

  <Navbar overlay glass className="surface-dark">
    ...
  </Navbar>
  ```

  `surface-dark` and `surface-light` are utility classes that override `--text` for the subtree. They're safelisted in `global.css`.

  ### What was removed
  - `Heading.onDark`
  - `Button.onDark`
  - `Link.onDark`
  - `Navbar.bgDark`
  - The internal `--navbar-color` variable (now reads `--text` directly)

  ### What changed under the hood
  - `Heading` always reads `text-(--text)` (theme-aware default, surface-class overridable)
  - `Button`'s transparent variants (`text`, `outline`) read `text-(--text)`. Filled variants (`primary`, `secondary`, `light`, `danger`) keep their hardcoded text colors.
  - `Link`'s variant-styled links read `text-(--text)`. The default underlined link keeps its blue/blue-400 theme-aware colors. `button-primary` keeps its light-on-primary text.
  - `Navbar`, `Navbar.Brand`, `Navbar.Content` all read `text-(--text)`.

  ### Migration

  Find any callsite passing `onDark` or `bgDark`:
  1. Drop the prop.
  2. Add `className="surface-dark"` (or `surface-light`) on the _container_ with the colored background — usually a `<Section>`, `<Navbar>`, hero `<div>`, etc.

  Internal callsites in `apps/web`, `apps/historia`, and `apps/idem-admin` have been migrated.

  ### Future direction

  Only `--text` is overridden today. The same pattern will extend naturally to `--text-muted`, `--border`, and other tokens as components need them — without growing the prop API of every individual component.

- d86894a: Replace `NumberCard` with a new `ValueTile` primitive at `@eventuras/ratio-ui/core/ValueTile`, and add a `tile` variant to `Card`.

  ```tsx
  // Convenience API — replaces NumberCard
  <ValueTile number={42} label="Total events" />

  // Compound API — for editorial stat phrases with rich markup
  <ValueTile>
    <ValueTile.Value>
      <em className="text-(--accent)">240+</em> articles
    </ValueTile.Value>
    <ValueTile.Caption>Across reading, writing, research, and craft</ValueTile.Caption>
  </ValueTile>

  // Card.tile — quieter editorial card surface
  <Card variant="tile">
    <Heading as="h4" marginBottom="xs">Tokens</Heading>
    <p className="text-sm text-(--text-muted)">Color scales, typography…</p>
  </Card>
  ```

  ### `ValueTile`
  - Two APIs in one component: a `number` + `label` shorthand (matching the prior `NumberCard` shape) and a compound `ValueTile.Value` + `ValueTile.Caption` for rich editorial markup.
  - `orientation?: 'vertical' | 'horizontal'` — defaults to `vertical` (used by Hero side panels and dashboard tiles); `horizontal` lays them out baseline-aligned for inline data displays.
  - No surface of its own — wrap in `Card` (e.g. `variant="outline"` or `variant="tile"`) when you want a border or background.
  - Adopts the editorial brand typography: serif Linseed-800 display value, small muted caption — replaces the prior cold sans-bold look in `NumberCard`.

  ### `Card.tile`

  New variant: `p-6 rounded-lg border border-(--border-1) bg-(--card)` — a quieter editorial card with the modern surface tokens, separate from the heavier `default` variant.

  ### Breaking
  - **`@eventuras/ratio-ui/visuals/NumberCard` is removed.** Migration: replace
    ```tsx
    <NumberCard number={n} label={l} variant="outline" />
    ```
    with
    ```tsx
    <Card variant="outline" className="text-center">
      <ValueTile number={n} label={l} className="items-center" />
    </Card>
    ```
    `apps/web`'s `EconomySection.tsx` is migrated as part of this change.

### Minor Changes

- c42ceff: Add a type-to-confirm gate to `AlertDialog`. Set `confirmText` and the primary button stays disabled until the user types that exact phrase (whitespace trimmed, case-sensitive). Pair `confirmLabel` with it for a localised instruction.

  ```tsx
  <AlertDialog
    variant="destructive"
    isOpen={open}
    onClose={() => setOpen(false)}
    onPrimaryAction={handleDelete}
    title="Delete event?"
    primaryActionLabel="Delete event"
    cancelLabel="Cancel"
    confirmText="delete"
    confirmLabel='Type "delete" to confirm'
  >
    This will permanently remove the event and all registrations.
  </AlertDialog>
  ```

  Reserve for irreversible actions where a single misclick is too easy. When `confirmText` is set the input is auto-focused on open (instead of the cancel button), and pressing Enter while the phrase matches triggers the primary action.

  Also: the `Input` primitive now forwards `ref` so callers can imperatively focus it.

- 90b83f5: Add `AlertDialog` for prompts that interrupt the user (confirmations, destructive actions, errors).

  API mirrors React Spectrum's `AlertDialog`:

  ```tsx
  <AlertDialog
    isOpen={open}
    onClose={() => setOpen(false)}
    variant="destructive"
    title="Delete event?"
    primaryActionLabel="Delete"
    cancelLabel="Cancel"
    onPrimaryAction={handleDelete}
  >
    This will permanently remove the event and all registrations. This cannot be
    undone.
  </AlertDialog>
  ```

  Variants: `'confirmation' | 'information' | 'destructive' | 'error' | 'warning'`. `destructive` and `error` render the primary button in the new `danger` style and auto-focus `Cancel` for safety. `autoFocusButton` overrides the focus heuristic when needed.

  Built on top of the compound `Dialog` primitive with `role="alertdialog"` so it picks up the correct ARIA semantics. A new `danger` variant on `Button` ships with this release.

- 9056263: Add a `subtle` variant to `Badge` for use as a category tag or kicker that sits inside a card / list row without shouting. Outline pill on a quiet tinted background, mono-uppercase typography, status-tinted colors that mirror the existing filled variants.

  ```tsx
  <Badge variant="subtle">Course</Badge>
  <Badge variant="subtle" status="warning">Few seats</Badge>
  ```

  Pairs with the existing filled variant — same `status` enum, same `Status`-keyed colors. Default remains `variant="filled"` so existing usages are unchanged. Use the subtle variant as the canonical "category tag" inside Strip / Card content where the badge supports the surface rather than competing with it.

- 439d1bc: Refresh the `Card` `hoverEffect` treatment to match the canonical interactive card pattern, using the existing `--shadow-card-hover*` tokens so the glow stays theme-aware.

  ```tsx
  <Card hoverEffect>…</Card>
  ```

  When `hoverEffect` is on, the card now:
  - Lifts its surface to `--card-hover`.
  - Picks up `--primary` on the border.
  - Gains a soft Linseed-tinted glow (`--shadow-card-hover` when the card has a base shadow, `--shadow-card-hover-tile` when `shadow="none"`).
  - Transitions snappily — `duration-200`, `ease-out`.

  The glow is implemented via the shadow tokens defined in `theme.css`:

  ```css
  --shadow-card-hover-tile: 0 2px 6px
    color-mix(in oklch, var(--primary) 12%, transparent);
  --shadow-card-hover: 0 3px 10px
    color-mix(in oklch, var(--primary) 15%, transparent);
  ```

  Theme-aware automatically via `--primary` (Linseed-600 light, Linseed-400 dark).

  The card stays put on hover (no translate) so cursor pass-by doesn't make text twitch. Reserve `hoverEffect` for cards that act as clickable surfaces.

- 811526d: Give `Container` a responsive default horizontal padding (`px-3 sm:px-4 lg:px-6`) so content stops running edge-to-edge on narrow viewports. Consumers that need a different value or none at all can override via `padding` or `paddingX` (any of those, including `paddingX="none"`, suppresses the default).

  Before: at viewport widths below the configured `size`, content rendered flush against the screen edge — visually broken on mobile across most apps that compose with `Container`.

  After: 12px / 16px / 24px horizontal breathing room kicks in by default. Matches the convention used by Tailwind's `container` utility, MUI, and Chakra.

- 8c058ec: Final dark-mode token sweep — replace remaining legacy `dark:bg-gray-*` / `dark:text-gray-*` Tailwind classes across core, layout, blocks, and visuals components with semantic CSS-variable tokens. Forms (#1381) and commerce (#1382) covered the rest. Now all dark-mode in `@eventuras/ratio-ui` reads warm (Linseed/Linen) instead of cold neutral gray.

  ```tsx
  // Before
  "text-gray-900 dark:text-white" /
    "bg-white dark:bg-gray-800" /
    "border-gray-200 dark:border-gray-700";

  // After
  "text-(--text)" / "bg-card" / "border-border-1";
  ```

  ### Touched (34 files)

  `Badge`, `Breadcrumbs`, `Button`, `CommandPalette`, `DescriptionList`, `Footer`, `Image`, `Kbd`, `Link`, `List`, `Lookup`, `Menu`, `Navbar`, `NavList`, `ObfuscatedEmail`, `PageOverlay`, `ProductCard`, `Schedule`, `SplitButton`, `Stepper`, `Table`, `TableOfContents`, `Tabs`, `Timeline`, `ToggleButton`, `ToggleButtonGroup`, `TreeView`, `ActionBar`, `Dialog`, `Drawer`, `Stack`, `Error`, `SessionWarning`, `ProgressBar`.

  ### Notable refactors
  - **`Button` variants** rewritten to use semantic tokens: `primary` → `bg-(--primary) text-(--text-on-primary)`, `secondary` → `bg-card border-border-1 text-(--text)`, `outline` → `border-border-2 hover:border-(--primary)`, `danger` → `bg-error text-error-on`. The `light` variant keeps `primary-100/dark:primary-800` brand tints.
  - **`Stepper` status colors** mapped to status palette: `bg-green-500 dark:bg-green-600` → `bg-success-500`, `bg-red-500 dark:bg-red-600` → `bg-error-500`, `bg-primary-600 dark:bg-primary-500` → `bg-(--primary)`. Connector "upcoming" → `bg-(--border-2)`.
  - **Inputs and popovers** rounded to `rounded-lg` (8px) per the canonical 8px reference. Lookup input bumped from `rounded-md` to `rounded-lg`.
  - **`Badge`/`PageOverlay`** removed redundant `dark:` duplicates that hardcoded the same value.
  - **Glass overlays** in `Footer`, `Navbar` (when `glass`), and `ActionBar` now route through the existing `--overlay-hover/press/drag` tokens (`bg-overlay-hover/press/drag`) instead of hardcoded `bg-black/X dark:bg-white/X` patterns. Visual: ActionBar near-identical (5%→4-6%); Footer slightly subtler in light (10%→8%); Navbar glass tint reduced in light (20%→12%) and slightly stronger in dark (10%→16%) — now consistent with the system convention that dark surfaces benefit from a more visible overlay.

  ### Remaining `dark:` (intentional)

  After this sweep, ~17 `dark:` occurrences remain. All are intentional brand/status/neutral palette tints: `bg-primary-100 dark:bg-primary-800` for selected/focused list states, `ring-primary-200 dark:ring-primary-800` for Stepper rings, `bg-neutral-50 dark:bg-neutral-900` in `tokens/colors.ts` `surfaceBgClasses`. These differ in shade per theme by design and don't bypass the token system.

- 6b4dc48: Migrate `Dialog` to React Aria Components' full `ModalOverlay` / `Modal` / `Dialog` stack.

  The previous custom overlay (low-level `@react-aria/overlays` + custom backdrop `<div>` + manual click-outside via `e.target === e.currentTarget` + manual Escape handling) is replaced with RAC's high-level primitives. Visual output is unchanged, but the dialog now ships with proper a11y/UX semantics that were previously missing:
  - **Focus trap** — Tab cycles within the dialog and can no longer escape to elements behind the overlay.
  - **Focus restoration** — focus returns to the trigger element when the dialog closes.
  - **Scroll lock** — the body no longer scrolls underneath the open dialog.
  - **Click outside / Escape** are now handled by RAC, with structured `isDismissable` and `isKeyboardDismissDisabled` controls instead of always-on hardcoded behavior.
  - **Portal handling** is built in (no more direct dependency on `@react-aria/overlays`'s `Overlay`).

  ### New props

  ```tsx
  <Dialog
    isOpen={open}
    onClose={close}
    isDismissable={false} // backdrop click no longer closes
    isKeyboardDismissDisabled // Escape no longer closes
  >
    <Dialog.Heading>Confirm something important</Dialog.Heading>
    <Dialog.Content>...</Dialog.Content>
    <Dialog.Footer>...</Dialog.Footer>
  </Dialog>
  ```

  Both new props default to RAC's defaults (`isDismissable: true`, `isKeyboardDismissDisabled: false`), so existing call sites get no behavior change beyond the a11y/UX wins above.

  `AlertDialog` automatically inherits these improvements since it composes `Dialog` internally.

- d2e3286: `Footer`'s `dark` prop now flips the background as well as the text tone — sets `bg-primary-900` (Linseed deep) instead of just adding `surface-dark`. In dark mode the footer also picks up a thin `border-primary-700` top border so it reads as a separate block against the matching-tone page surface.

  Light footer (default) is unchanged. Apps already passing `dark` will see a real dark surface instead of just dark-tone text on the previous overlay-press background.

- 18c0976: Replace legacy `dark:bg-gray-*` / `dark:text-gray-*` Tailwind classes across the forms components with semantic CSS-variable tokens, so dark mode reads warm (Linseed/Linen) instead of cold neutral gray. Also unifies input rounding to `rounded-lg` (8px) per the canonical reference.

  ```tsx
  // Before — cold gray, hardcoded for both themes
  "bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600";

  // After — semantic tokens, same classes work on both themes
  "bg-card text-(--text) border-border-1";
  ```

  ### Token mapping applied

  | Legacy                                                   | Replacement                                                               |
  | -------------------------------------------------------- | ------------------------------------------------------------------------- |
  | `text-gray-900 dark:text-gray-100`                       | `text-(--text)`                                                           |
  | `text-gray-600 dark:text-gray-400`                       | `text-(--text-muted)`                                                     |
  | `text-gray-500 dark:text-gray-400`                       | `text-(--text-subtle)`                                                    |
  | `text-blue-600 dark:text-blue-400`                       | `text-(--primary)`                                                        |
  | `text-red-500 dark:text-red-400`                         | `text-error-text`                                                         |
  | `text-green-500 dark:text-green-400`                     | `text-success-text`                                                       |
  | `bg-white dark:bg-gray-800`                              | `bg-card`                                                                 |
  | `bg-gray-50 dark:bg-gray-800`                            | `bg-card`                                                                 |
  | `bg-gray-100 dark:bg-gray-800`                           | `bg-card`                                                                 |
  | `border-gray-300 dark:border-gray-600`                   | `border-border-1`                                                         |
  | `border-gray-200 dark:border-gray-700`                   | `border-border-1`                                                         |
  | `border-gray-300 dark:border-gray-400`                   | `border-border-2`                                                         |
  | `hover:bg-gray-100 dark:hover:bg-gray-700`               | `hover:bg-card-hover`                                                     |
  | `focus:ring-blue-500 dark:focus:ring-blue-400`           | `focus:ring-(--focus-ring)`                                               |
  | `data-[selected]:bg-blue-500 data-[selected]:text-white` | `data-[selected]:bg-(--primary) data-[selected]:text-(--text-on-primary)` |

  ### Files migrated

  `forms/styles/formStyles.ts`, `forms/Input/Input.tsx`, `forms/Input/Checkbox.tsx`, `forms/Input/PhoneInput.tsx`, `forms/Select/Select.tsx`, `forms/RadioGroup/RadioGroup.tsx`, `forms/ListBox/ListBox.tsx`, `forms/NumberField/NumberField.tsx`, `forms/SearchField/SearchField.tsx`.

  ### Rounded corners

  Inputs now use `rounded-lg` (8px) per the canonical reference: `formStyles.defaultInputStyle` previously had no rounding (rendered as a sharp rectangle in `SearchField`); `Input.tsx` and `ListBox` were on `rounded-md`; `NumberField` was a mix of `rounded-md`/`rounded-lg`. All unified.

  ### Not changed

  Two intentional brand-palette tints remain: `Select.tsx` and `formStyles.ts` use `bg-primary-100 dark:bg-primary-800/900` for "selected/focused" list states. No semantic token exists for "tinted-primary" backgrounds, and using `bg-(--primary)` directly would be too saturated for a list item background.

- 2205b54: Add `Heading.Group` and `Heading.Eyebrow` compound subcomponents, then refactor `Section` and `Hero` to delegate their eyebrow/title pairs to them. The compound API surface of `Section.Eyebrow`, `Section.Title`, `Hero.Eyebrow`, and `Hero.Title` is unchanged — this is an internal consolidation so all three components share one set of heading primitives.

  ```tsx
  <Heading.Group>
    <Heading.Eyebrow>The library</Heading.Eyebrow>
    <Heading as="h2">What's inside</Heading>
  </Heading.Group>
  ```

  ### New primitives
  - **`Heading.Group`** — renders `<hgroup>`, the semantic HTML element for grouping a heading with an eyebrow, kicker, or tagline. This provides semantic structure for the pair, though assistive-technology presentation may vary.
  - **`Heading.Eyebrow`** — small mono-font kicker line. `tone="primary"` (default) uses Linseed primary — quieter, for subordinate body sections. `tone="accent"` uses Ochre accent — louder, for the page hero.

  ### Internal refactors
  - `Section.Eyebrow` delegates to `Heading.Eyebrow` (tone `"primary"`).
  - `Section.Title` delegates to `Heading` with the section-tier serif styling.
  - `Section.Header` wraps its left column in `Heading.Group`, so the eyebrow + title pair renders inside an `<hgroup>` automatically.
  - `Hero.Eyebrow` delegates to `Heading.Eyebrow` (tone `"accent"`, with hero-tier size overrides).
  - `Hero.Title` delegates to `Heading` with the hero-tier serif styling.

- 38f2ec7: Add `<Hero>` block — an editorial-pattern section for the top of a page.

  Compose with `Hero.Main` (left column with eyebrow, title, lead, actions) and optionally `Hero.Side` (right column for stats, asides, secondary CTAs). When `Hero.Side` is omitted the layout collapses to a single column. Pairs with the surface-token system via `dark`.

  ```tsx
  import { Hero } from "@eventuras/ratio-ui/blocks/Hero";

  <Hero>
    <Hero.Main>
      <Hero.Eyebrow>A knowledge platform</Hero.Eyebrow>
      <Hero.Title>
        Build something{" "}
        <em className="font-serif text-(--primary)">considered</em>,{" "}
        <em className="font-serif text-(--accent)">curated</em>, and worth
        coming back to.
      </Hero.Title>
      <Hero.Lead>
        A place for long-form articles and editorial collections ...
      </Hero.Lead>
      <Hero.Actions>
        <Button variant="primary" size="lg">
          Browse the library
        </Button>
      </Hero.Actions>
    </Hero.Main>
    <Hero.Side>
      {/* freeform — stat blocks, image, supplementary content */}
    </Hero.Side>
  </Hero>;
  ```

  ### Subcomponents
  - `Hero.Main` — left column wrapper
  - `Hero.Side` — right column wrapper (border-left divider, hidden on mobile)
  - `Hero.Eyebrow` — small mono-font ochre kicker line above the title
  - `Hero.Title` — large serif heading, `<h1>` by default (configurable via `as`). Accepts rich children — wrap accent words in `<em>` with a color class for the editorial italic look.
  - `Hero.Lead` — body lead paragraph, muted text, `max-w-[44ch]`
  - `Hero.Actions` — flex row of CTA buttons

  ### Why a block, not just classes

  The hero pattern (eyebrow + serif title + lead + actions, optionally with a stat panel divider on the right) shows up across multiple Eventuras-platform tenants. Codifying it as a compound block means the editorial proportions (line-height 1.05, balanced text, `--space-2xl` padding, `1.4fr/1fr` grid) are preserved across consumers without each one re-implementing them.

  The `Pages/Page Demo` story is updated to use `<Hero>` rather than hand-rolling the layout.

- 2c509b0: Add compound subcomponents to `Section` for the editorial section-header pattern (eyebrow + serif title with optional CTA link), plus export `ArrowUpRight` from `@eventuras/ratio-ui/icons`.

  ```tsx
  <Section paddingY="lg">
    <Container>
      <Section.Header>
        <Section.Eyebrow>Aktuelle samlinger</Section.Eyebrow>
        <Section.Title>
          Det skjer i <em className="font-serif text-(--primary)">Nordland</em>
        </Section.Title>
        <Section.Link href="#">Se alle</Section.Link>
      </Section.Header>

      {/* …content… */}
    </Container>
  </Section>
  ```

  ### Subcomponents
  - **`Section.Header`** — flex row with `justify-between` + `items-baseline`. Auto-detects `Section.Link` children and pushes them to the right; everything else (eyebrow, title, free markup) stacks on the left. Drop the link to get a single-column header.
  - **`Section.Eyebrow`** — small mono-font kicker line, Linseed primary by default. (Hero.Eyebrow uses Ochre accent — sections stay subordinate to the page hero.)
  - **`Section.Title`** — serif heading at ~36px, renders as `<h2>` by default (override via `as`). Accepts rich children — wrap accent words in `<em>` with a color class.
  - **`Section.Link`** — text link with auto-appended `ArrowUpRight` icon that nudges on hover.

  ### Icon export

  `ArrowUpRight` is now part of the central icon export, alongside the existing `Chevron*` set.

  The `Pages/Page Demo` story uses the new pattern in its "What's inside" section.

- 71d4644: `Section.Link` now accepts an `as?: React.ElementType` prop so consumers can render through a framework-specific Link component (Next.js, TanStack, etc) instead of the default plain `<a>`. Use this for internal routes to keep client-side navigation and prefetching:

  ```tsx
  import { Link } from "@eventuras/ratio-ui-next/Link";

  <Section.Header>
    <Section.Title>Featured</Section.Title>
    <Section.Link as={Link} href="/collections/foo">
      See all
    </Section.Link>
  </Section.Header>;
  ```

  Default behaviour is unchanged when `as` is omitted.

- da8ba03: Self-host the brand fonts (Source Serif 4 + Source Sans 3) and drop the Google Fonts CDN dependency.

  The fonts ship as variable WOFF2 in the published package, both axes (weight 200–900 + italic) covered. They're exposed as a separate opt-in stylesheet so the bundler keeps them as files rather than inlining them into the main CSS.

  ```ts
  // In your root layout — once
  import "@eventuras/ratio-ui/ratio-ui.css";
  import "@eventuras/ratio-ui/fonts.css"; // new — adds Source Serif 4 + Source Sans 3
  ```

  Without the `fonts.css` import, the type tokens fall back to the system serif/sans stack defined in `tokens/typography.css` (`ui-serif, Georgia, serif` etc.). Existing apps using the Google Fonts CDN behavior will silently fall back to system fonts after upgrading without the new import.

  All apps in this repo (`apps/web`, `apps/historia`, `apps/idem-admin`, `apps/idem-idp`, `apps/dev-docs`) have been migrated to add the `fonts.css` import.

  ### License

  Source Serif 4 and Source Sans 3 are licensed under the SIL Open Font License 1.1. The full license text and copyright notices are bundled with the fonts at `src/fonts/OFL.txt` and ship with the published package.

  ### WOFF2

  The fonts are shipped as WOFF2 (variable). WOFF2 is supported in 97%+ of browsers and is roughly 60–75% smaller than the original variable TTFs (~1 MB total vs ~3 MB). The four files are roughly 137 KB / 168 KB (Sans italic / roman) and 343 KB / 424 KB (Serif italic / roman).

  ### Why a separate import

  Vite's library mode + Tailwind v4's CSS pipeline inline all `@font-face url()` references as base64 data URLs by default, which would have ballooned the bundled `ratio-ui.css`. Shipping `fonts.css` as a hand-written file outside the Vite bundle keeps the URLs intact, lets the consumer's bundler resolve them as separate cacheable assets, and keeps the main CSS small.

- 59474a4: Add `Strip` (beta) — a three-column horizontal card primitive for chronological listings, calendar entries, search results, and any dense row-shaped content where date / identity, body, and meta / action separate naturally. Marked `@beta` in JSDoc — prop shape, slot contract, and visual treatment may change before release without major bumps.

  ```tsx
  import { Strip } from "@eventuras/ratio-ui/core/Strip";

  <Strip hoverEffect href="/events/123">
    <Strip.Lead>
      <span className="font-mono text-xs uppercase">SEP</span>
      <span className="font-serif text-5xl">14</span>
    </Strip.Lead>
    <Strip.Body>
      <h3 className="font-serif text-xl">Course title</h3>
      <p className="text-sm text-(--text-muted)">Optional headline.</p>
    </Strip.Body>
    <Strip.Trail>
      <span>Venue</span>
      <span>View →</span>
    </Strip.Trail>
  </Strip>;
  ```

  Layout: `160px / 1fr / 280px` columns above the `md` breakpoint, stacks to one column below it. The leading slot picks up a deeper Linen tint (`bg-secondary-300` light, `bg-primary-900` dark) so it reads as a separate column at a glance; dashed-border separators flip from vertical to horizontal when the strip stacks. Pass `href` to render the strip itself as an anchor — the whole row becomes clickable.

  Internal slot separators echo the outer `border` prop, so `border={false}` or `border="none"` yields a truly borderless strip with no internal dividers either.

  Inherits Card-tier interactive props: `hoverEffect` (1px lift + primary border + soft glow on hover), `color` (semantic surface tint), `shadow`, `border`, `radius`, and the margin family. Defaults to `shadow="none"` since strips read as flat list rows by default.

  Lives next to `Card` rather than under it (no `Card.Strip` namespacing) so the two primitives stay independent — `Card` keeps its single-block contract, `Strip` owns the row pattern.

- 294e31f: Add a `dark` boolean prop to `Section`, `Container`, `Navbar`, and `Footer` for declaring a dark-toned surface concisely.

  Builds on the surface-token system: instead of writing `className="surface-dark"` by hand, callers pass the boolean and the component applies the class. The className remains the right tool for non-container elements and for the rare `surface-light` opt-in case.

  ```tsx
  // Before — className still valid
  <Section className="surface-dark" style={heroBg}>...</Section>
  <Navbar className="surface-dark" overlay glass>...</Navbar>

  // After — concise prop
  <Section dark style={heroBg}>...</Section>
  <Navbar dark overlay glass>...</Navbar>
  ```

  Internal callsites in `apps/web` and `apps/idem-admin` migrated to use the prop.

### Patch Changes

- f193007: Tune `Button` typography, sizing and motion to read leaner and match the design reference:
  - **Font weight** dropped from `font-bold` (700) to `font-medium` (500) across all variants. Source Sans 3 at 700 was reading too "loud" against the warm Linseed/Linen surfaces; 500 carries the brand intent without shouting.
  - **Sizes stepped down one Tailwind level** so buttons take less vertical real estate and match the design reference more closely:
    - `sm`: `px-3 py-1 text-xs` (was `px-3 py-0.5 text-sm`)
    - `md`: `px-4 py-2 text-sm` (was `px-4 py-1 text-base`)
    - `lg`: `px-6 py-3 text-base` (was `px-6 py-2 text-lg`)
  - **Transition** snapped from `duration-500` to `duration-200`. Hover/focus feels instant.
  - **Active scale** brought down from `scale-110` (10%) to `scale-[1.04]` (4%). Reads as a deliberate "pressed" cue rather than a bounce.
  - Removed `hover:shadow-sm` — buttons in the design don't lift on hover.
  - Added explicit `border-transparent` on `primary` and `danger` so the border doesn't fall back to `currentColor` and outline the filled background.

- 0c33e7e: Follow-up to #1383 — fix three issues spotted in review:
  - **`Button.tsx`** primary and danger variants used `border` without an explicit color, defaulting to `currentColor`. With the new semantic text tokens (`text-(--text-on-primary)`, `text-error-on`), the border picked up a high-contrast outline against the button fill in dark mode. Now `border-transparent`.
  - **`Menu.tsx`** trigger button had the same `border` + `currentColor` issue. Now `border-transparent`.
  - **`Link.tsx`** default link styling used hardcoded `decoration-blue-600/30 hover:decoration-blue-800` for the underline color, ignoring the warm Linseed/Linen theme. Switched to `decoration-current/30 hover:decoration-current` so the underline follows the link color.

- 8d120ff: Differentiate `Card` `default` and `tile` variants more clearly:
  - **`default`** — elevated card: 1px `border-border-2` (visible hairline), `rounded-xl`, `shadow-sm` (up from `shadow-xs`). Reads as "lifted" — for primary content surfaces.
  - **`tile`** — flat editorial card: 1px `border-border-1` (subtle hairline), `rounded-lg`, no shadow, roomier padding. Reads as "quiet" — for content tiles in grids.
  - **`outline`** — unchanged (1px `border-border-1`, transparent fill, no shadow).

  The visual hierarchy now comes from three axes — border tone (`border-2` louder vs `border-1` quieter), radius (`xl` vs `lg`), and elevation (`shadow-sm` vs none) — rather than border width. All three border-bearing variants share the 1px hairline so the system reads as one family.

- 23bffe4: Fix `Card` so `transparent` takes precedence over `color` (matches the documented prop contract), and update the Outline story doc comment to use the new composable API (`transparent border` instead of `variant="transparent"`).
- 0026040: Replace legacy `dark:bg-gray-*` / `dark:text-gray-*` Tailwind classes in the commerce components (`CartLineItem`, `OrderSummary`) with semantic CSS-variable tokens, so dark mode reads warm (Linseed/Linen) instead of cold neutral gray.

  ```tsx
  // Before
  "text-gray-900 dark:text-white" /
    "text-gray-500 dark:text-gray-400" /
    "border-gray-200 dark:border-gray-700";

  // After
  "text-(--text)" / "text-(--text-subtle)" / "border-border-1";
  ```

  The "Fjern" remove button moves from `text-red-600 dark:text-red-400` to `text-error-text hover:opacity-80`.

  Second sweep in the dark-mode token migration; forms went out in a previous PR. Core components and blocks still pending.

- e941cf7: Fix `Strip` to work in React Server Components. The initial implementation used `createContext` / `useContext` to propagate the borderless state to slot children, which forced consumers to wrap any page rendering a `Strip` with `'use client'` (or saw a Next.js build error: "You're importing a module that depends on `createContext` into a React Server Component module").

  Replace the context with a `data-borderless` attribute on the strip root and named Tailwind group-data variants on the slots — same behaviour, no React context, server-component-safe everywhere.

- 59fd88b: Fix `ValueTile` to work in React Server Components. The compound API used `createContext` / `useContext` to propagate the `orientation` from the root to `ValueTile.Caption`, which forced any page rendering a `ValueTile` to wrap with `'use client'` (or saw a Next.js build error: "createContext only works in Client Components").

  Replace the context with a `data-orientation` attribute on the root + named Tailwind `group-orientation-horizontal/value-tile:` variant on the caption — same observable behaviour, no React context, server-component-safe everywhere.

- a29b507: Stop bundling runtime dependencies into published library output, and stop minifying.

  The vanilla/react/next library presets used to inline every transitive dep (e.g. `oauth4webapi` was bundled into `@eventuras/fides-auth`) and minify class/function names. Two consequences:
  - **`instanceof` failed across module boundaries.** A consumer importing `ResponseBodyError` from `openid-client` got a different class than the one a library threw, because the library carried its own bundled+renamed copy.
  - **Stack traces were unreadable** — minified names like `j` instead of `ResponseBodyError`.

  The presets now:
  - Auto-externalize every entry in the consumer's `dependencies`, `peerDependencies`, and `optionalDependencies` (plus `node:*` built-ins).
  - Set `build.minify: false` (libraries should not minify — consumers minify their own bundle).
  - Emit sourcemaps so consumer stack traces map back to original sources.

  No API changes — all affected packages are bumped `patch`. The only observable effect is leaner, more debuggable output: deps are required at install time (already the case via each lib's `dependencies`) instead of duplicated inside the bundle.

- Updated dependencies [a29b507]
  - @eventuras/logger@0.8.1

## 1.3.0

### Minor Changes

- 135e60e: feat(ratio-ui): Dialog size prop; refactor(web): widen + clean ProductModal

  **ratio-ui**: `<Dialog>` takes a new `size` prop (`sm | md | lg | xl`)
  mapped to 28 / 32 / 42 / 56 rem max-widths on the panel. Default is
  `md` (~32rem). Callers that need the previous narrower width can opt
  in with `size="sm"`. Arbitrary max-width values are used in place of
  Tailwind's `max-w-md/lg/xl` utilities because ratio-ui's spacing
  tokens override the same `--spacing-*` scale those utilities read
  from; untangling the spacing/width scales is tracked as a follow-up.

  **web**: `ProductModal` now uses `size="lg"` for a more usable editing
  width, lays the three numeric fields (price / vat / min quantity) in a
  3-column grid on ≥sm viewports, and drops dead code: an unused
  `useForm`/`reset` pair that never drove the smartform-backed form, and
  the `<ConfirmDiscardModal>` wiring whose `setConfirmDiscardChanges`
  was never invoked. Also deletes the now-orphaned
  `ConfirmDiscardModal.tsx`.

- 521eb30: fix(ratio-ui): decouple semantic spacing utilities from Tailwind's spacing scale

  `spacing.css` used to alias `--spacing-xs/sm/md/lg/xl` to the fluid
  `--space-*` tokens so utilities like `p-md`, `pb-xs`, and `gap-lg`
  picked up semantic sizing. Tailwind v4 also derives size utilities
  (`max-w-*`, `w-*`, `h-*`, `min-w-*` …) from the same `--spacing-*`
  scale, so the override silently shrank every named width utility —
  `max-w-lg` came out at 2.25rem instead of the standard 32rem, which is
  why Dialog panels and other width-constrained components rendered as
  tall narrow columns.

  Dropped the `--spacing-*` aliases and defined the semantic spacing
  utilities explicitly with `@utility` (scope matches what
  `buildSpacingClasses()` in `./spacing.ts` emits: p/px/py/pt/pb,
  m/mx/my/mt/mb, gap — each in xs/sm/md/lg/xl). The raw `--space-*`
  fluid tokens are untouched.

  **Visible effect**: `p-md`, `pb-xs`, `gap-lg` etc. keep working and
  keep the same values. `max-w-md/lg/xl` now fall back to Tailwind's
  `--container-*` defaults (28/32/36 rem), restoring correct widths in
  `Image`, `CommandPalette`, `Error`, `PageOverlay`, and anywhere else
  those utilities are used.

  **Migration note**: only the explicit set above is generated
  automatically now. Classes that previously worked only because
  `--spacing-md/lg/xl` existed as Tailwind theme keys — e.g. `pl-md`,
  `pr-md`, `space-x-md`, `size-lg` — are no longer generated. A sweep
  of `apps/` and `libs/` found no callers, but if one turns up, use
  an arbitrary value (`pl-[var(--space-m)]`) or add a dedicated
  `@utility` rule in `spacing.css`.

## 1.2.0

### Minor Changes

- b5de2d6: feat(navbar): `overlay`/`glass` props and container-aligned content

  Adds two composable props to `<Navbar>`:
  - `overlay` — absolute positioning pinned to the viewport top. The navbar
    floats over the next sibling (typically a hero section) without
    reserving layout space and scrolls away with the page. Mutually
    exclusive with `sticky`.
  - `glass` — translucent dark background with backdrop-blur, for the
    classic "glass navbar over hero image" look.

  Combine with `bgDark` for white text readable over dark hero imagery:

  ```tsx
  <Navbar overlay glass bgDark>
    <Navbar.Brand>…</Navbar.Brand>
    <Navbar.Content className="justify-end">…</Navbar.Content>
  </Navbar>
  ```

  The inner content row now also applies the Tailwind `container` class so
  brand and navigation align with `<Container>`-wrapped page content
  instead of stretching to the viewport edges.

  See the `OverlayGlass` story for a live example.

  Also safelists a set of commonly-needed layout utilities in ratio-ui's
  bundled CSS: spacing (`pt-16…pt-40`, `pb-16…pb-40`, `mt-16…mt-40`,
  `mb-16…mb-40`) and hero viewport heights (`min-h-[20vh]` through
  `min-h-[80vh]`). Consumers (apps/\*) can now use these without setting
  up their own Tailwind entry.

- 6dbc23a: feat(core): add `Timeline` component (beta)

  New compound component `Timeline` + `Timeline.Item` under
  `@eventuras/ratio-ui/core/Timeline` for rendering chronological event
  lists — audit logs, order history, registration activity, and the
  upcoming BusinessEvent feed.

  ```tsx
  import { Timeline } from "@eventuras/ratio-ui/core/Timeline";

  <Timeline>
    <Timeline.Item
      timestamp="2026-04-19 10:22"
      title="Order created"
      status="success"
      actor="Ada Lovelace"
    />
    <Timeline.Item
      timestamp="2026-04-19 10:25"
      title="Payment method updated"
      actor="Ada Lovelace"
    >
      Changed from Email invoice to EHF invoice.
    </Timeline.Item>
  </Timeline>;
  ```

  Props on `Timeline.Item`: `timestamp`, `title`, optional `actor`,
  `status` (controls dot color), `icon` (replaces the dot), and
  `children` for additional metadata or supporting content.

  Marked as **beta** via a `@beta` JSDoc tag. Prop shape and visuals may
  change before the component is promoted out of beta.

## 1.1.1

### Patch Changes

- 839913f: fix(navbar): apply text color directly on Brand and Content via context

  The `bgDark` text color was only set on the parent `<nav>`, relying on
  CSS inheritance to reach links inside `Navbar.Brand` and
  `Navbar.Content`. This broke when the consumer app ran a separate
  Tailwind build (e.g. Ignis with React Router) where ratio-ui's
  `--text-light` CSS variable wasn't defined, or when two preflight
  layers interfered.

  Now the resolved text-color class is passed down via React context and
  applied directly on `NavbarBrand` and `NavbarContent`, so links
  inside get the correct color regardless of CSS variable availability
  or cascade ordering.

- 0ec59ba: Move build/dev tooling from `dependencies` to `devDependencies`:
  `@storybook/react`, `@tailwindcss/vite`, `@tailwindcss/postcss`,
  `@swc/helpers`, and `ajv`. None are imported in runtime code — they
  were incorrectly listed as production dependencies, causing
  `npm install @eventuras/ratio-ui` to pull in ~50MB of tooling that
  consumers never use.

## 1.1.0

### Minor Changes

- 161ee7b: feat(navbar): compound component API with `Navbar.Brand` and `Navbar.Content`

  The Navbar now supports a compound-component pattern for full control
  over brand, navigation, and action zones:

  ```tsx
  <Navbar sticky>
    <Navbar.Brand>
      <Link to="/">
        <Logo /> Ignis
      </Link>
    </Navbar.Brand>
    <Navbar.Content>
      <NavLink to="/events">Events</NavLink>
      <div className="ml-auto flex gap-2">
        <SearchField />
        <UserMenu />
      </div>
    </Navbar.Content>
  </Navbar>
  ```

  `Navbar.Brand` is optional — admin bars and secondary navbars can use
  just `Navbar.Content`. Stacking two `<Navbar>` gives a double-navbar
  layout with no additional API.

  The previous `title` / `titleHref` / `LinkComponent` props still work
  for backward compatibility but are deprecated in favour of
  `Navbar.Brand`.

## 1.0.4

### Patch Changes

- 3543c98: fix(card): use `border-border-1` token for the default variant's border
  so custom `border` and `borderColor` props override cleanly in both
  light and dark mode. The previous hardcoded `border-gray-200/50` +
  `dark:border-gray-700/50` meant dark mode kept the gray color even when
  the consumer supplied a colored border.
- Updated dependencies [7d2b896]
- Updated dependencies [fc1f5dc]
  - @eventuras/logger@0.8.0

## 1.0.3

### Patch Changes

- 7c9fe79: chore: update dependencies
- Updated dependencies [7c9fe79]
  - @eventuras/logger@0.7.1

## 1.0.2

### Patch Changes

- e0b00a9: Minor layout refreshments: subtle border and shadow on default Card, improved category group spacing

## 1.0.1

### Patch Changes

- e073558: Rename component exports that shadow built-in globals (Error → ErrorBlock/FieldError, Number → NumberField), remove identical sub-expressions in Link, and fix duplicate CSS properties with missing font fallback

## 1.0.0

### Major Changes

- abaa171: ### Unified spacing, border, color, and status APIs (ADR-0001)

  Major prop cleanup across ratio-ui in preparation for 1.0. The goal:
  typed semantic props instead of raw Tailwind strings, a single shared
  `Status` vocabulary across all status-bearing components, and consistent
  HTML attribute forwarding.

  #### New shared types and utilities
  - `Space` — 6-step semantic spacing scale (`'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl'`),
    backed by fluid CSS tokens
  - `SpacingProps` — `padding`, `paddingX`, `paddingY`, `paddingTop`, `paddingBottom`,
    `margin`, `marginX`, `marginY`, `marginTop`, `marginBottom`, `gap` — all typed as `Space`
  - `BorderProps` — typed `border`, `borderColor`, `radius` props
  - `Color` — full semantic palette (`neutral`, `primary`, `secondary`, `accent`,
    `success`, `warning`, `error`, `info`)
  - `Status` — status subset (`neutral`, `success`, `warning`, `error`, `info`)
  - `buildSpacingClasses(props)` and `buildBorderClasses(props)` — typed mappers
    exported from `@eventuras/ratio-ui/tokens`
  - `cn(...inputs)` — `clsx` + `tailwind-merge`, exported from
    `@eventuras/ratio-ui/utils`
  - `buildCoverImageStyle(url, style?, overlay?)` — exported from
    `@eventuras/ratio-ui/utils`

  #### Tailwind v4 theme extension

  `tokens/spacing.css` now registers `--spacing-xs` through `--spacing-xl` so
  that `p-xs`, `gap-md`, `m-lg` etc. work as standard Tailwind utilities.

  #### Component changes

  Component props migrated from raw Tailwind strings to the new typed APIs:
  - **Box** — uses `SpacingProps` + `BorderProps`. `BoxSpacingProps`,
    `BoxBackgroundProps`, `BoxContentProps`, and the old `buildSpacingClasses`
    are removed. `getBackgroundStyle` is renamed to `buildCoverImageStyle` and
    moved to `utils/`.
  - **Stack** — `gap` uses the shared `Space` type. The `'2xl'` value is removed.
  - **Container** — uses `SpacingProps` + forwards HTML attrs.
  - **Section** — single Section component at `layout/Section`. The old
    `core/Section` is removed. `container`, `grid`, `backgroundColorClass`,
    `backgroundImageUrl`, and `backgroundImageOverlay` props removed; consumers
    use `<Container>` wrapping, `className`, and `style={buildCoverImageStyle(...)}`
    directly. New typed `color?: Color` prop for surface colors.
  - **Card** — uses `SpacingProps` + `BorderProps`. `dark`, `container`, `grid`,
    and `backgroundColorClass` props removed. New typed `color?: Color` prop.
    `Card.css` removed; surface tokens live in `tokens/theme.css` (`--card`,
    `--card-hover`).
  - **Button** — default `margin="m-1"` removed (parents control spacing).
    `padding`, `margin`, `border`, `width`, `height` props removed.
  - **ButtonGroup** — uses `SpacingProps` + forwards HTML attrs.
  - **Heading**, **Text**, **Lead**, **Link** — use `SpacingProps`. `border`,
    `width`, `height` props removed.
  - **Text**, **Lead** — `text`/`children` props are now a discriminated union;
    passing both is a compile-time error instead of a runtime throw.
  - **Story**, **StoryHeader**, **StoryBody**, **StoryFooter** — use
    `SpacingProps` + forward HTML attrs.
  - **Panel** — `intent` prop renamed to `status`, uses shared `Status` type.
    `Panel.css` removed; classes mapped via Tailwind Records using design tokens.
  - **Badge** — `variant` renamed to `status`. `'positive'`/`'negative'` removed
    in favor of `'success'`/`'error'`. `'warning'` added. Uses shared `Status`.
  - **Toast** — old `core/Toast` component removed. See the separate toast
    changeset: the toast system is rewritten on top of React Aria and now lives
    at `@eventuras/ratio-ui/toast` (replacing the standalone `@eventuras/toast`
    package).
  - **PageOverlay** — `variant` renamed to `status`. `'default'` becomes
    `'neutral'`. Uses shared `Status`.
  - **Error block** — `tone` renamed to `status`. Uses shared `Status`.
  - **ErrorPage** — `tone` renamed to `status`. `'fatal'` renamed to `'error'`.
    Uses shared `Status`.
  - **DescriptionList** — now a compound component. Use
    `<DescriptionList.Item>`, `<DescriptionList.Term>`,
    `<DescriptionList.Definition>`, or the new `<DescriptionList.Description term="...">`
    shortcut. The standalone `Item`, `Term`, `Definition` exports are removed.
  - **Dialog** — `DialogModal` and `DialogModalProps` are no longer exported
    (internal implementation detail).

  #### Other cleanups
  - All `default exports` replaced with named exports (~25 components). Menu
    retains `Object.assign` compound pattern.
  - `gridGapClasses` and `getGridClasses` removed (no consumers).
  - `tailwind-merge` added as a dependency.
  - New `testId` prop on Container, Section, Card, Heading, ButtonGroup, and
    Story blocks for consistency with other components.
  - New export paths: `@eventuras/ratio-ui/tokens` and `@eventuras/ratio-ui/utils`.

  #### Migration

  For most consumers, the migration is mechanical:

  ```tsx
  // Before
  <Heading as="h2" padding="pb-3">Title</Heading>
  <Section padding="py-8" backgroundColorClass="bg-gray-50 dark:bg-gray-900">
  <Badge variant="positive">Active</Badge>
  <Panel variant="alert" intent="error">Error</Panel>

  // After
  <Heading as="h2" paddingBottom="xs">Title</Heading>
  <Section paddingY="lg" color="neutral">
  <Badge status="success">Active</Badge>
  <Panel variant="alert" status="error">Error</Panel>
  ```

  For unusual spacing values that don't map to the semantic scale, use
  `className` as the escape hatch.

- 7b0c54c: Add accessible toast system at `@eventuras/ratio-ui/toast`, replacing the standalone `@eventuras/toast` package.

  ## Why

  The previous `@eventuras/toast` package was a custom XState machine rendering plain `<div>`s. It lacked landmark navigation, focus management, pause-on-hover, and proper screen reader announcements. We've rewritten it on top of [React Aria's toast primitives](https://react-aria.adobe.com/react-aria/Toast.html) and folded the package into ratio-ui so all UI lives in one place.

  ## What changed
  - **New export path**: `@eventuras/ratio-ui/toast`. The standalone `@eventuras/toast` package has been removed.
  - **Accessibility**: toast region is now a landmark (navigate with F6 / Shift+F6), focus is managed on close, timers pause on hover/focus, screen readers announce content correctly.
  - **Animations**: toasts slide in/out via CSS animations targeting react-aria's `data-entering` / `data-exiting` attributes.
  - **No provider required**: `ToastsContext` is removed. Toast state lives in a singleton `toastQueue`. Just render `<ToastRenderer />` once at the app root.
  - **Dependencies**: `xstate`, `@xstate/react`, and `uuid` are no longer needed for toasts.

  ## Public API

  The `useToast()` hook signature is unchanged:

  ```ts
  toast.success(message, options?): string
  toast.error(message, options?): string
  toast.warning(message, options?): string
  toast.info(message, options?): string
  toast.remove(key): void
  ```

  Each method returns a string `key` that can be passed to `toast.remove()` for programmatic dismissal.

  ## Migration

  ```diff
  - import { useToast } from '@eventuras/toast';
  + import { useToast } from '@eventuras/ratio-ui/toast';

  - import { ToastRenderer, ToastsContext } from '@eventuras/toast';
  + import { ToastRenderer } from '@eventuras/ratio-ui/toast';
  ```

  Providers that wrapped children in `<ToastsContext.Provider>` must drop the wrapper:

  ```diff
  - <ToastsContext.Provider>
  -   <ToastRenderer />
  -   {children}
  - </ToastsContext.Provider>
  + <ToastRenderer />
  + {children}
  ```

  Remove `@eventuras/toast` from your app's `package.json` dependencies.

### Minor Changes

- 202f819: ### Add `Lookup` component for async typeahead pickers

  New `Lookup<T>` component in `core/Lookup/`, exposed as
  `@eventuras/ratio-ui/core/Lookup`. Generic, inline typeahead picker for
  "search asynchronously, navigate results with the keyboard, pick one to
  trigger an action" flows — the pattern that was previously duplicated
  between `UserLookup` and `EventLookup` in `apps/web`.

  ```tsx
  <Lookup<UserDto>
    label="Search User"
    placeholder="Search by name or email (min 3 characters)"
    minChars={3}
    load={searchUsers}
    getItemKey={(u) => u.id!}
    getItemLabel={(u) => u.name ?? ""}
    getItemTextValue={(u) => `${u.name} ${u.email}`}
    renderItem={(u) => (
      <>
        <div className="font-medium">{u.name}</div>
        <div className="text-sm text-gray-600">{u.email}</div>
      </>
    )}
    onItemSelected={(u) => setSelected(u)}
    emptyState="No users found"
  />
  ```

  Built on `react-aria`'s `Autocomplete` + `ListBox` + `useAsyncList`. Handles
  loading spinner, min-char threshold, re-query dedup after selection, and
  empty/placeholder states internally. Placed in `core/` next to
  `CommandPalette` because it is a standalone interactive widget — not a form
  control — and is used to trigger actions rather than collect form values.

### Patch Changes

- Updated dependencies [6e7d2d4]
  - @eventuras/logger@0.7.0

## 0.14.1

### Patch Changes

- d5634da: Remove default `margin="m-1"` from Button component to follow spacing principle where parents control spacing between children.

## 0.14.0

### Minor Changes

- bbb9111: ### ratio-ui
  - Add `ActionBar` layout component for grouping page-level actions

  ### Web
  - Add "Preview certificate" button that opens certificate HTML preview in a new tab
  - Refactor event editor tabs to use `ActionBar` for save and certificate actions

- 0e1796e: ### Menu
  - Rounded corners, softer dividers, and stable border on dropdown menu
  - Add `Menu.ThemeToggle` compound component with Sun/Moon icons from lucide-react
  - Export `Sun` and `Moon` icons from ratio-ui

  ### Web
  - Add dark/light theme toggle to user menu
  - Use translated strings for logout label (was hardcoded)
  - Add `lightTheme` / `darkTheme` translation keys (nb-NO, en-US)

## 0.13.0

### Minor Changes

- 0b4b869: feat(ratio-ui): Add ProgressRing and ProgressBar components with shared animation hook, semantic color tokens, Storybook stories, and MDX documentation.

## 0.12.0

### Minor Changes

- fce9a48: ### 🧱 Features
  - feat(ratio-ui): add TreeView, TableOfContents, and ThreeColumnLayout components (897252d) [@eventuras/ratio-ui]

- cc205db: ### 🧱 Features
  - feat(ratio-ui): add Schedule and ScheduleItem components with styles (8a1c65d) [@eventuras/ratio-ui]

  ♻️ Refactoring
  - refactor(ratio-ui): update eslint configuration to use flat config format (d4e68fa) [@eventuras/ratio-ui]

  ### 🧹 Maintenance
  - chore(ratio-ui): better heading layout (68ccaac) [@eventuras/ratio-ui]
  - chore(ratio-ui): update quote layout (a76df51) [@eventuras/ratio-ui]

- 21d0d6f: ### 🧱 Features
  - feat(ratio-ui): implement CommandPalette component with keyboard shortcuts and search (c0b761a) [@eventuras/ratio-ui]
  - feat(ratio-ui): enhance Select component with testing capabilities and improved styles (1162681) [@eventuras/ratio-ui]

  ### 🐞 Bug Fixes
  - fix(ratio-ui): auto-expand items when currentPath changes (a0853d3) [@eventuras/ratio-ui]
  - fix(ratio-ui): enhance focus management with focus trap and aria attributes (2ce2054) [@eventuras/ratio-ui]
  - fix(ratio-ui): remove redundant position property from body styles (c074ffe) [@eventuras/ratio-ui]

## 0.11.0

### Minor Changes

- c32e23c: ## UI Components: Form improvements and new SearchField

  ### Bug Fixes
  - **Label component**: Fixed critical bug where children were not rendered inside `<AriaLabel>` tags, causing labels to appear empty

  ### Features
  - **SearchField component**: New search input with built-in 300ms debouncing, search icon, and clear button
    - Dark mode support
    - Configurable debounce delay
    - forwardRef support
    - Uses formStyles.defaultInputStyle for consistency
  - **ToggleButtonGroup**: Added dark mode styling with proper border rendering using z-index layering

  ### Improvements
  - **SearchField stories**: Updated to demonstrate new debouncing API
  - **AutoComplete**: Exports raw React Aria SearchField for composable patterns
  - Removed DebouncedInput export (replaced by SearchField with built-in debouncing)

- 39bd56b: Add Panel component for alerts, callouts, and notices

  **New Component:**
  - **Panel**: Versatile container component for displaying contextual messages
    - Three variants: `alert`, `callout`, `notice`
    - Five intents: `info`, `success`, `warning`, `error`, `neutral`
    - Automatic ARIA `role="alert"` for alert variant
    - Dark mode support
    - Customizable via className prop

- c32e23c: ## Refactor: Form components and UI improvements

  ### Breaking Changes
  - **TextField**: Now uses `useController` instead of `register` for better field state access
    - Provides direct access to field errors and validation state
    - More consistent with React Hook Form best practices

  ### Bug Fixes
  - **Label component**: Fixed critical bug where children were not rendered inside `<AriaLabel>` tags
  - **SearchField**: Removed duplicate clear button by relying on React Aria's built-in clear functionality
  - **React Hooks violations**: Removed all conditional returns before hook calls in form components (TextField, Input, NumberInput, Select, CheckboxInput, HiddenInput)
  - **UserLookup**: Fixed Popover positioning error by adding explicit `triggerRef` prop

  ### Features
  - **SearchField component** (ratio-ui): New component with built-in 300ms debouncing, search icon, and dark mode support
  - **ToggleButtonGroup**: Added dark mode styling and fixed border rendering with z-index layering
  - **Form consistency**: Refactored Select and PhoneInput to use `useController` for consistent patterns across controlled components

  ### Pattern Improvements

  All smartform components now follow consistent patterns:
  - **Uncontrolled inputs** (Input, NumberInput, CheckboxInput, HiddenInput): Use `register`
  - **Controlled components** (TextField, Select, PhoneInput): Use `useController`

## 0.10.1

### Patch Changes

- 4a6097f: Enhanced dark mode support across UI components.

## 0.10.0

### Minor Changes

- ### 🧱 Features

  **ratio-ui:**
  - Add new `AutoComplete` component with async loading and client-side filtering capabilities
  - Add new `SearchField` component for search inputs
  - Add new `ListBox` component for accessible list selection
  - Add new `TextField` component as complete form field with label, description, and error handling

  **smartform:**
  - Export new `TextField` component for react-hook-form integration
  - Refactor `Input` component to be a lightweight primitive
  - Update `NumberInput` to use `Label` component instead of `InputLabel`

  **web:**
  - Update multiple admin forms to use new AutoComplete component
  - Migrate forms from Input to TextField where appropriate

  ### 🐞 Bug Fixes

  **ratio-ui:**
  - Enhance AutoComplete with improved selected label handling and filtering logic

  ### ♻️ Refactoring

  **ratio-ui:**
  - Replace Input component with TextField for better separation of concerns
  - Rename `InputLabel` to `Label` for consistency

## 0.9.0

### Minor Changes

- ### 🧱 Features

  **ratio-ui:**
  - Add new `AutoComplete` component with async loading and client-side filtering capabilities
  - Add new `SearchField` component for search inputs
  - Add new `ListBox` component for accessible list selection
  - Add new `TextField` component as complete form field with label, description, and error handling

  **smartform:**
  - Export new `TextField` component for react-hook-form integration
  - Refactor `Input` component to be a lightweight primitive
  - Update `NumberInput` to use `Label` component instead of `InputLabel`

  **web:**
  - Update multiple admin forms to use new AutoComplete component
  - Migrate forms from Input to TextField where appropriate

  ### 🐞 Bug Fixes

  **ratio-ui:**
  - Enhance AutoComplete with improved selected label handling and filtering logic

  ### ♻️ Refactoring

  **ratio-ui:**
  - Replace Input component with TextField for better separation of concerns
  - Rename `InputLabel` to `Label` for consistency

- ### 🧱 Features
  - Add `CartLineItem` and `OrderSummary` components for e-commerce functionality
  - Add `Stack` component for flexible layout
  - Add `Breadcrumbs` component for navigation
  - Add `Story` components with two-column layout support
  - Add `ThemeToggle` component for dark mode switching
  - Add `NumberField` component integration
  - Enhance `Image` component with improved handling and grid layout support
  - Update theme configuration with mode toggle decorator

  ### 🐞 Bug Fixes
  - Add missing colors to theme
  - Correct prose handling in `RichText` component
  - Decrease width of `NumberField` for better UI consistency

  ### ♻️ Refactoring
  - Restructure CSS imports and add new styling options
  - Code cleanup and organization improvements

### Patch Changes

- Updated dependencies
  - @eventuras/logger@0.6.0

## 0.8.2

### Patch Changes

- chore: update deps

## 0.8.1

### Patch Changes

- chore: update dependencies across frontend packages

## 0.8.0

### Minor Changes

- ### 🧱 Features
  - feat(ratio-ui): adds new splitButton (4f50613) [@eventuras/ratio-ui]

## 0.7.0

### Minor Changes

### 🧱 Features

- feat(ratio-ui): add radiogroup (2e0013c) [@eventuras/ratio-ui]
- feat(ratio-ui): add togglebutton (13ec24a) [@eventuras/ratio-ui]
- feat(ratio-ui): eventuras icons from lucide (fa5e901) [@eventuras/ratio-ui]
- feat(ratio-ui): enhance error reporting components (53cb7b2) [@eventuras/ratio-ui]
- feat(ratio-ui): add Stepper component (d528a71) [@eventuras/ratio-ui]
- feat(web,ratio-ui): implement error handling components and overlays for better user feedback (b18c222) [@eventuras/ratio-ui]

### 🐞 Bug Fixes

- fix(ratio-ui): align react versions (1ef8329) [@eventuras/ratio-ui]
- fix(ratio-ui): add @vitejs/plugin-react dependency (f92a19e) [@eventuras/ratio-ui]
- fix(ratio-ui): testid naming fix (8935a38) [@eventuras/ratio-ui]
- fix(ratio-ui): testId for phoneInput (d3b2e83) [@eventuras/ratio-ui]
- fix(ratio-ui): specify client only comonents (5048023) [@eventuras/ratio-ui]

### ♻️ Refactoring

- refactor(ratio-ui): move next components to separate lib (7839941) [@eventuras/ratio-ui]
- refactor(web,ratio-ui): streamline imports and enhance type definitions across components (9a64a93) [@eventuras/ratio-ui]
- refactor(ratio-ui): enhance exports (379c72f) [@eventuras/ratio-ui]

### 🧹 Maintenance

- chore(ratio-ui): add some more stories (088166b) [@eventuras/ratio-ui]
- chore(ratio-ui): integrate Vitest with Storybook and add accessibility testing support (157d6ed) [@eventuras/ratio-ui]

### Patch Changes

- Updated dependencies
  - @eventuras/logger@0.5.0

## 0.6.0

### Minor Changes

- ## Initial history (pre-Changesets)
  - feat(ratio-ui): implement ErrorPage component with customizable tones and fullscreen support (e5a4ae0)
  - feat(ratio-ui): new Image component (14b5498)
  - feat(ratio-ui): phone input component with country selector (d738c68)
  - chore(ratio-ui): upgrade to storybook v9 (df6ce57)
  - feat(ratio-ui): implement new Menu component and user session handling (#931) (4fa3081)
  - feat(ratio): add storybook theming (2917436)
  - feat(ratio): new navlist component (58910ec)
  - feat(ratio): update navbar with stories (49cef11)
  - feat(ratio): adds some more stories (0c430b6)
  - ci(ratio): adds storybook ci (d7b36d9)
  - chore(ui): move Footer and Navbar to ui lib (5f9616c)
  - refactor(ui): refactor Card imports (191a722)
  - feat(ui): section component and box refactored (52fb7b0)
  - feat(ui): update button styles (#910) (b7a7e17)
  - feat(ui): add storybook themes (f9cff12)
  - feat(ui): adds storybook again to ratio ui (90d67b8)
  - refactor(ui): new folder structure (2931ffc)
  - refactor(ui): rename ui library to ratio-ui (2a3b25d)
  - chore(ui): upgrade to tailwind v4 (ec91676)
  - feat(ui): add multiline text input (fef28b0)
