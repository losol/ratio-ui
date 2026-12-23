# @eventuras/ratio-ui-native

## 0.4.6

### Patch Changes

- 84bb7f4: `Button`, `ActionButton`, `Link`, `SkipLink`, `SearchField`, `Checkbox`, `Chat.Log` and `Console.Body` take `ref` as a regular prop instead of through `forwardRef`, as React 19 allows; so do `Link` in `ratio-ui-next` and `ChatLog` in `ratio-ui-native`. Nothing changes for callers: the ref still reaches the same element, and `ComponentRef` and `ComponentProps<…>['ref']` give the same types.
- Updated dependencies [a51ac2e]
  - @eventuras/ratio-ui-core@0.12.0

## 0.4.5

### Patch Changes

- Updated dependencies [5fa70c8]
  - @eventuras/ratio-ui-core@0.11.0

## 0.4.4

### Patch Changes

- d850a67: Accessibility fixes in two native components:
  
  - `Chart.Legend` with `interactive`: a series you switch off keeps its label at full contrast. Only the swatch fades now, and the struck-through label and `aria-pressed` still show it is off. Before, the whole entry faded to 55% opacity and the label dropped to about 2.5:1 contrast.
  - `ChatLog` link preview cards are named by the text they show (site, title and description) instead of the title alone. Screen readers announce what is on the card, and voice-control users can activate it by saying any of that text. If you query the card by its accessible name in tests, match part of it, for example `{ name: /Map of the conference centre/ }`.
- Updated dependencies [41f1fab]
- Updated dependencies [42a155b]
- Updated dependencies [be11860]
  - @eventuras/ratio-ui-core@0.10.0

## 0.4.3

### Patch Changes

- Updated dependencies [6a1e414]
  - @eventuras/ratio-ui-core@0.9.0

## 0.4.2

### Patch Changes

- Updated dependencies [90a40df]
  - @eventuras/ratio-ui-core@0.8.0

## 0.4.1

### Patch Changes

- Updated dependencies [e48a538]
- Updated dependencies [b2c9738]
  - @eventuras/ratio-ui-core@0.7.0

## 0.4.0

### Minor Changes

- 84ed491: New `@eventuras/ratio-ui-native/charts` (beta): the web's `Chart` for the app, from the same model in `@eventuras/ratio-ui-core/charts` and the same palette — `Chart.Legend` (`interactive` to fade a series out and back), `Chart.Plot` with `Chart.Grid`, `Chart.Bars` (stacked, grouped, negative), `Chart.Line`, `Chart.Tooltip` (tap a category), `Chart.YAxis` and `Chart.XAxis`, and `Chart.Table`, the numbers behind a toggle for a screen reader. Bars, grid and labels are Views placed in percent; the line is `react-native-svg` (an optional peer, needed only for this subpath and badges).

### Patch Changes

- Updated dependencies [eeeabd8]
- Updated dependencies [84ed491]
  - @eventuras/ratio-ui-core@0.6.0

## 0.3.1

### Patch Changes

- f2e40a8: Relax the Node engine requirement to >=22 (drop the <25 upper bound).
- Updated dependencies [42aefdd]
- Updated dependencies [c5675a0]
- Updated dependencies [2fd0eb2]
- Updated dependencies [134c22d]
- Updated dependencies [f2e40a8]
  - @eventuras/ratio-ui-core@0.5.0

## 0.3.0

### Minor Changes

- cef3e23: New `@eventuras/ratio-ui-native/badges` (beta): `AchievementBadge` and `AchievementBadgeArt` draw an Open Badges achievement as a medallion in the app, through `react-native-svg` (an optional peer dependency, needed only for this subpath), from the same `BadgeDisplay` and the same outline geometry as the web — four shapes, three metals, a glyph or a symbol, a caption, and the earned, locked and in-progress states, in `tile`, `row` and `art` layouts. The ink is the theme's primary and the paper its card. The data and baking from `@eventuras/ratio-ui-core/badges` are re-exported.

### Patch Changes

- Updated dependencies [cef3e23]
  - @eventuras/ratio-ui-core@0.4.0

## 0.2.1

### Patch Changes

- Updated dependencies [3b16620]
  - @eventuras/ratio-ui-core@0.3.0

## 0.2.0

### Minor Changes

- 622c7dc: ratio-ui-core: shadows belong to the components, in layers. A `Shadow` is one layer and takes an optional `spread`; a component's shadow is `ShadowLayers` (one or more layers) or `null`, its colours references where the CSS has them. So a theme can say what the standard theme's soft, multi-layer shadows are, not only Bureau's hard one. `ThemeMode` holds colours only: `shadowHard`, `shadowHardLg`, `shadowHardXl` and `ShadowKey` are gone, and Bureau writes its hard shadow straight into its components. `components.button` takes `pressedScale` (the standard button grows on press; Bureau's is 1). `resolveTheme()` gives `components` per mode (`components.light`, `components.dark`), each shadow inked in it. `toCssValue` writes layers, a spread and `null`.
  
  ratio-ui-native: `useTheme()` gives the component tokens of the mode in use, and `shadow(layers)` writes every layer, with its spread. `Button` scales by `pressedScale` while pressed.
- f2cde73: ratio-ui-core: `components.card.featured` (beta) — the frame of the card that should stand out: `borderWidth`, `borderColor` and `shadow`, the native counterpart of the web's `--card-featured-*` tokens. Bureau's is an 8px primary border with no shadow, held to `themes/bureau.css` by its drift test. `Theme` now requires the key.
  
  ratio-ui-native: `Card` takes `featured`, framed by the theme's `components.card.featured`, with its shadow in place of the elevation's. A featured card keeps its frame while pressed.

### Patch Changes

- Updated dependencies [622c7dc]
- Updated dependencies [f2cde73]
  - @eventuras/ratio-ui-core@0.2.0

## 0.1.0

### Minor Changes

- 787af43: `ChatLog` (beta): the channel log for React Native. It takes the same `ChatLogMessage[]` as the web's `Chat.Log` and reads links and mentions with the shared rules in `@eventuras/ratio-ui-core/chat`.
  
  - Each row puts the nick and time above the text, the web's narrow layout. Messages that mention `me` get the band, ops and voiced users get their glyph, and a screen reader hears the role by name.
  - Links in the text and link-preview cards open through `onOpenLink`, `Linking.openURL` by default. Previews have a fixed square thumbnail, so rows don't move when images load.
  - Reactions show under the message. With `onToggleReaction`, tapping one adds or takes back yours; `ChatReactions` is exported too.
  - `event`, `action` and `divider` rows as on the web.
  - It is a `FlatList` (other list props pass through) and does not scroll itself, the same contract as the web's log.
  
  The chat types are re-exported from the package. The reaction picker, a highlighted message and message links are not in native yet.
- c8cf845: New package: Ratio UI for React Native and Expo (SDK 57, React Native 0.86). The first components draw from `@eventuras/ratio-ui-core`'s theme data:
  
  - `RatioProvider` and `useTheme()`: Bureau by default, in the device's light or dark mode unless `colorScheme` says otherwise. A component works without a provider too.
  - `Text` (size, tone, weight, font role) and `Heading` (display font, announced with its level).
  - `Button` in five variants (primary, secondary, outline, text, danger) and three sizes, with the theme's radius, resting shadow and press. Bureau moves a pressed button into its hard shadow.
  - `Card` with the theme's border, corner and shadow per elevation tier. With `onPress` it becomes one pressable target that lifts while pressed.
  
  The hard shadow is a `boxShadow` style. An eslint rule and a build guard keep the package off `react-dom`, `react-native-web` and the web packages.

### Patch Changes

- e71c292: The chat's data and rules move to `@eventuras/ratio-ui-core/chat` (beta), so the web and the native chat log read a message the same way:
  
  - Types: `ChatLogMessage`, `ChatReaction`, `ChatLinkPreview`, `ChatRole`.
  - Rules: `segmentChatText` (links and mentions), `sameNick` and `mentionsNick`, and `hostOf`, `previewLabel` and `hasPreviewContent` for link previews. `hostOf` reads the host with a pattern rather than `new URL()`, whose `hostname` React Native does not implement.
  - Unit-tested in core, where until now the segmenter was only covered through Storybook.
  
  `@eventuras/ratio-ui` depends on `@eventuras/ratio-ui-core` and its `Chat.*` components use these rules. Its public exports are unchanged: `ChatLogMessage`, `ChatRole`, `ChatReaction` and `ChatLinkPreview` are re-exported from `@eventuras/ratio-ui/chat`. A correction to an earlier changelog entry: the highlighted row in `Chat.Log` (`highlightedId`) has a primary-coloured edge, not an accent one.
  
  `@eventuras/ratio-ui-native` marks every component and its props `@beta`, and its LICENSE header names the package. `ratio-ui-core` marks its component tokens and scales `@beta`, and its README says the package is beta.
- 1c90770: ratio-ui-core: the chat's colours join the theme (beta) — `chatNick`, `chatNickOp`, `chatNickVoice`, `chatMentionBg`, `chatReactionMeBg` and the rest of the web's `--chat-*` colours, in both modes — with `scale.accent` and `components.chat` (`barShadow`, `popoverShadow`). Bureau's values match `tokens/chat.css` and `themes/bureau.css`, held by its drift test. `Theme` now requires these keys.
  
  ratio-ui-native: `ChatLog` and `ChatReactions` read the chat's colours from the theme instead of borrowing the warning family, so the voice nick and the mention band match the web.
- Updated dependencies [12b6f96]
- Updated dependencies [e71c292]
- Updated dependencies [1c90770]
- Updated dependencies [ba2dfd5]
- Updated dependencies [775797c]
  - @eventuras/ratio-ui-core@0.1.0
