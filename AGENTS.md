# AGENTS.md

Instructions for AI coding agents working in this repository. People start
with [CONTRIBUTING.md](CONTRIBUTING.md); this file builds on it.
[CLAUDE.md](CLAUDE.md) imports this file, so every agent reads the same rules.

## The repository

- A pnpm and Turbo monorepo with twelve packages under `packages/`. The main
  one is `@eventuras/ratio-ui`: React 19, React Aria Components and
  Tailwind CSS 4. `@eventuras/ratio-ui-core` holds the theme data and pure
  rules with no React, DOM or CSS; the other packages build on the two.
- In `packages/ratio-ui/src`, components are grouped by use (`core`, `forms`,
  `layout`, `blocks`, `pages`, …). A component folder holds the
  implementation, an `index.ts`, a `*.stories.tsx` file and, when needed, CSS,
  tests and a `README.md`. Every `src/**/index.ts(x)` is a build entry, so a
  new folder needs its own `index.ts` and an export in `package.json` if it
  is not covered by an existing pattern.
- Package-level contracts and decisions live in `packages/*/docs/`, with ADRs
  in `docs/adr/`. Read the ones your change touches before you start.

## Commands

| Command | Use |
| --- | --- |
| `pnpm install` | Install dependencies. |
| `pnpm lint` | Biome lint and format check. Fails on any finding. |
| `pnpm lint:fix` | Format and apply Biome's safe fixes. |
| `pnpm typecheck` | Typecheck every package, tests included. |
| `pnpm build` | Build every package, including the guard scripts below. |
| `pnpm test:unit` | Unit tests. Fails first if a test file is collected by no Vitest project. |
| `pnpm test:storybook` | Storybook tests in Chromium, accessibility checks included. Needs `pnpm exec playwright install chromium` once. |
| `pnpm exec vitest run --project <name> <file>` | One test file. A project's name is the `name` in the package's `vitest.config.ts`, else the package name (`@eventuras/ratio-ui-core`); `storybook` runs the stories. |
| `pnpm changeset` | Add a changeset. |

Before you push, run `pnpm lint`, `pnpm typecheck`, `pnpm build` and
`pnpm test:unit`, and `pnpm test:storybook` when you changed a component or a
story.

## Component API

These rules apply to new components and to the props you add or change. Not
every existing component follows them yet; do not rename an existing prop on
your own (see *Breaking changes*).

- Components built on React Aria take React Aria's prop names: `onPress`,
  `isDisabled`, `isRequired`, `isInvalid`, `value` and `onChange`,
  `selectedKeys` and `onSelectionChange`, `isOpen` and `onOpenChange`.
  Components on a plain HTML element keep the HTML names (`onClick`,
  `disabled`).
- Accessible names use the native `aria-label`, never an `ariaLabel` prop.
- Text a component renders itself goes in a `labels` object. Each entry falls
  back to English, so callers pass only what they translate.
- New form fields report errors with `errorMessage` and `isInvalid`, as
  `NumberField` does.
- Router links come in through a `LinkComponent` prop.
- Spacing props (`gap`, `padding`, …) take the `Space` scale from
  `tokens/spacing.ts`.
- A dark or filled background is a `surface` prop, not a `dark` boolean.
- Mark API that may still change in a minor release `@beta`.

### Plumbing

- Spread the remaining props on the root element, so `id`, `data-*`,
  `aria-*` and event handlers reach the DOM. Type the props as the root
  element's props plus the component's own. Do not add a `testId` prop:
  callers pass `data-testid`.
- Take `ref` as an ordinary prop. React 19 is required, so do not use
  `forwardRef`.
- Merge class names with `cn` from `utils/cn`, with the caller's `className`
  last, so it wins.

### Breaking changes

Breaking a public API waits for a major release. Until then, add the new name
next to the old one, mark the old one `@deprecated` with its replacement, and
list it in the upgrade guide (`packages/ratio-ui/docs/upgrading-to-3.md` for
3.0). Removing a deprecated API is the major release's job, not yours.

## Styling

- Components get their style from Tailwind classes in the TSX, merged with
  `cn` so that `className` always wins.
- Anything a theme or a parent may change is a component token, read with a
  fallback where it is used.
- Component CSS (`@layer components`, `.ratio-*` classes) is only for what
  classes cannot express well: state selectors, pseudo-elements, rules for
  children the component does not render itself, and keyframes.
- Colours, radii, shadows, z-index and durations always come from a token.
  Write token utilities as ADR 0002 says
  (`packages/ratio-ui/docs/adr/0002-token-utility-syntax.md`);
  `check-token-syntax` and `check-token-refs` fail the build otherwise.

## Server and client components

Everything that can render in a React Server Component must. A `'use client'`
component still renders to HTML on the server, but it ships JavaScript, and a
wrong boundary breaks the app's build or drops styles without an error.

- Put `'use client'` only on modules that need it: those that use hooks or
  context, define a class component, create event handlers, or import
  `react-aria-components`.
- When a component has both kinds of parts, split it. `X.tsx` has no
  directive: it attaches the compound statics, renders the presentational
  parts and sorts children into slots. `X.client.tsx` holds the interactive
  leaves. `core/Menu` is the model.
- A server module must not read a value (a class map, a constant) from a
  `'use client'` module: on the server the import is a reference, not the
  value. Move shared values into a plain module, as `core/Button/buttonStyles.ts`
  does.
- Do not find compound parts by `child.type` in a client root. Children from a
  server component arrive there as lazy elements; sort them in the shell.
- `pnpm build` runs `check-server-graph` and `check-client-statics` on the
  built output, and `packages/ratio-ui/tests/ServerComponents.test.tsx` renders
  components on the server. Keep both passing; do not silence them.

## Tests

The rules are in [CONTRIBUTING.md](CONTRIBUTING.md#tests). For agents in
particular:

- Put a component's tests next to it. Use a story's play function for
  interaction, and a unit test for logic that can regress without a visual
  change.
- Every story is an accessibility test. Fix a violation in a story you add
  instead of giving it an `a11y: { test: 'todo' }` override.
- Never delete, skip or weaken a test, or add an override, to make CI pass.

## Files

- New source files start with the licence header the neighbouring files
  carry (`// SPDX-License-Identifier: MPL-2.0` and the two lines above it).
- Never edit generated files: `dist/`, the `CHANGELOG.md` files (changesets
  writes them) and `pnpm-lock.yaml` by hand.
- Write everything in the repository in English.

## Commits, pull requests and releases

- Commit messages are `Type: Sentence`, with `Fix`, `Feature`, `Chore`,
  `Docs` or `Deps` as the type.
- Add a changeset for a user-visible change to a published package: `patch`
  for a fix, `minor` for new API. Write it for the app developer who reads the
  changelog.
- One concern per pull request. Report findings outside it in the pull
  request description instead of fixing them there.
- Never publish: do not run `pnpm release`, `changeset publish` or
  `npm publish`, and do not merge the `chore: version packages` pull request.
  Merging that one publishes; it is the owner's call.
- Never merge a pull request. The owner reviews and merges.
- Commit with the Git identity the repository is set up with, and add no
  AI-tool attribution: no `Co-Authored-By` trailer for an AI tool, and no
  "Generated with …" line in commits or pull request descriptions.
