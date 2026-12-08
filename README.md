# ratio-ui

Ratio UI is a React component library and design system for knowledge sharing.
It contains reusable UI components, design tokens, and Storybook documentation.
Build configs come from the shared `@eventuras/*` config packages maintained in
[origo](https://github.com/losol/origo). Linting uses [Biome](https://biomejs.dev),
configured in the root `biome.jsonc`.

## Packages

| Package | On npm | Description |
| --- | --- | --- |
| [`@eventuras/ratio-ui`](packages/ratio-ui) | yes | Core React components, layout primitives, forms, design tokens, CSS, and Storybook. |
| [`@eventuras/ratio-ui-core`](packages/ratio-ui-core) | yes | The design system as data: theme values and the token vocabulary. No React, no CSS. |
| [`@eventuras/ratio-ui-next`](packages/ratio-ui-next) | yes | Next.js wrappers for Ratio UI `Image` and `Link`. |
| [`@eventuras/ratio-ui-native`](packages/ratio-ui-native) | yes | Ratio UI for React Native and Expo, drawn from the core theme data. |
| [`@eventuras/ratio-ui-codeeditor`](packages/ratio-ui-codeeditor) | yes (alpha) | A CodeMirror 6 code editor dressed in Ratio UI. |
| [`@eventuras/ratio-ui-shiki`](packages/ratio-ui-shiki) | yes (alpha) | Shiki syntax highlighting for Ratio UI's `CodeBlock`. |
| [`@eventuras/ratio-ui-music`](packages/ratio-ui-music) | not yet | Presentational music controls: piano keyboard, pads, scope, beat indicator. |
| [`@eventuras/ratio-ui-sandbox`](packages/ratio-ui-sandbox) | not yet | Interactive React examples in a frame on a separate sandbox origin. |
| [`@eventuras/datatable`](packages/datatable) | yes | Data table on TanStack Table: sorting, filtering, pagination, expandable rows. |
| [`@eventuras/markdown`](packages/markdown) | yes | Markdown rendered with Ratio UI components. |
| [`@eventuras/markdown-core`](packages/markdown-core) | yes | Framework-agnostic markdown utilities and remark plugins. |
| [`@eventuras/markdown-react`](packages/markdown-react) | yes | React markdown engine behind a renderer contract that design-system bindings fill. |

"Not yet" means the package has no release on the npm registry: it has no
`*-publish.yml` workflow, so a release tags it without publishing it (see
[Changesets And Releases](#changesets-and-releases)).

## Requirements

- Node.js 24 (`.nvmrc` is the source of truth)
- pnpm 11

```bash
corepack enable
nvm use
pnpm install
```

The workspace uses pnpm's `minimumReleaseAge` setting to avoid resolving very
newly published packages during installs.

## Development

```bash
pnpm storybook      # run the Ratio UI Storybook on http://localhost:6006
pnpm build          # build all packages with Turbo
pnpm lint           # lint and check formatting with Biome; fails on any finding
pnpm lint:fix       # format and apply Biome's safe fixes
pnpm format         # format JavaScript and TypeScript files
pnpm typecheck      # typecheck every package, tests included
pnpm test           # run all tests (unit + Storybook play tests; needs Chromium)
pnpm test:unit      # package unit tests only (fails first if a test file is not collected)
pnpm test:storybook # Storybook play tests in Chromium
pnpm dev            # same as pnpm storybook
```

The Storybook play tests need a Chromium binary: run
`pnpm exec playwright install chromium` once.

## Storybook MCP

This repo now includes a root MCP config in `.mcp.json` for Storybook.

```bash
pnpm storybook      # start Storybook on http://127.0.0.1:6006
pnpm storybook:mcp  # run the Storybook MCP server
```

For focused package work, run a package's own scripts through pnpm's filter
support, and pick a Vitest project for its tests:

```bash
pnpm --filter @eventuras/ratio-ui build
pnpm lint packages/ratio-ui-next          # lint one package
pnpm exec vitest run --project ratio-ui   # one package's unit tests
```

Storybook and the Vitest workspace are configured at the repository root, so
`@eventuras/ratio-ui` has no `storybook` script of its own. Its `test` script
runs the unit tests only; the Storybook tests run from the root.

## Repository Layout

Inside `packages/ratio-ui/src`, components are grouped by intended use:

- `core`: general-purpose UI primitives such as Button, Card, Tabs, Table.
- `forms`: inputs and form helpers built around React Aria patterns.
- `layout`: layout primitives such as Container, Stack, Dialog, Drawer.
- `blocks`: larger composed sections such as Hero, Story, and error states.
- `pages`: page-level layouts and page states.
- `tokens`: CSS and TypeScript design token sources.
- `visuals`, `commerce`, `console`, `toast`: domain-oriented component groups.

## Documentation

- [`packages/ratio-ui/README.md`](packages/ratio-ui/README.md) explains how to install and consume the core package.
- [`packages/ratio-ui/docs`](packages/ratio-ui/docs) contains deeper notes on CSS exports, themes, token decisions, and component API design.
- Component behavior and examples live next to the component as Storybook stories.
- Small component-level README files are used where an API or integration needs more detail.

## Working On Components

Prefer the existing local pattern for a component group. A typical component
directory contains the component implementation, an `index.ts` export, optional
CSS, and a `*.stories.tsx` file.

Public components should be imported through package subpaths instead of a
single root barrel:

```tsx
import { Button } from '@eventuras/ratio-ui/core/Button';
import { TextField } from '@eventuras/ratio-ui/forms';
```

Most application entry points also need one of the CSS entry points from
`@eventuras/ratio-ui`; see
[`packages/ratio-ui/docs/css-exports.md`](packages/ratio-ui/docs/css-exports.md).

## Changesets And Releases

Versioning and publishing are handled with
[Changesets](https://github.com/changesets/changesets):

```bash
pnpm changeset          # describe a user-facing package change
pnpm changeset:version  # update package versions and changelogs
pnpm release            # publish packages to npm
```

The PR workflow warns when a changeset is missing. Documentation-only and
internal-only changes may not need one.

Releasing is automatic, and `pnpm release` above is only the manual fallback.
Merging a PR that carries a changeset makes the Release workflow open a
`chore: version packages` PR; merging *that* one bumps the versions, and the
same workflow then tags the released packages, cuts a GitHub release per tag,
and dispatches each package's `*-publish.yml` to publish it to npm. A package
without such a workflow is tagged but never published — the run log says so.

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for the local development workflow,
component authoring expectations, and pull request checklist.

## License

Licensed under the [Mozilla Public License 2.0](LICENSE)
(`MPL-2.0`). Copyright (c) 2026 Losol AS.
