# Contributing

Thanks for your interest in Ratio UI. This guide covers the contribution flow;
the project layout and package details are documented in [`README.md`](README.md).
AI coding agents follow [`AGENTS.md`](AGENTS.md), which builds on this guide.

## Ways To Contribute

We usually do not accept pull requests unless the change has been discussed and
agreed on in advance. This keeps the project direction clear and helps avoid
people spending time on work that may not fit the library.

There are still many useful ways to contribute:

- share ideas for components, tokens, documentation, or API improvements
- comment on existing issues and design discussions
- report bugs with clear reproduction steps, expected behavior, and screenshots
  or Storybook examples when relevant
- open an issue or discussion before starting a code change you would like to
  contribute

## Local Setup

Use the Node and pnpm versions declared by the repo. Setup and development
commands are documented in [`README.md`](README.md).

## Component Workflow

- Follow the existing pattern in the component's package and directory.
- Keep the public export in the component folder's `index.ts`.
- Add or update a Storybook story for visual states and expected usage.
- Add tests when behavior, state management, formatting, or accessibility logic
  can regress without a visual diff.
- Prefer existing tokens, CSS conventions, and package docs before adding new
  concepts.
- Keep business logic out of Ratio UI. Components should stay reusable across
  Eventuras products.

## Tests

- Put a component's unit tests next to it in `src`, as `Button.test.tsx`. The
  root `tests/` folder of a package is for tests that cover many components.
- Every test file must be collected by a Vitest project. `pnpm test:unit` fails
  first if one is not; add the package to `projects` in `vitest.config.ts` or
  widen the package's `include`.
- Type tests (`*.types.test.ts` or `.tsx`) hold no runtime tests. `tsc` checks
  them through `pnpm typecheck`, which also covers each package's `tests/`.
- Every story is an accessibility test: it fails on an axe violation. When a
  story has a known violation that the pull request does not fix, set
  `parameters: { a11y: { test: 'todo' } }` on that story with a
  `// TODO(a11y): fix <rule>, then drop this override.` comment above it.

## Linting And Formatting

`pnpm lint` runs [Biome](https://biomejs.dev) over the whole repository and
fails on any finding, warnings included. It checks formatting too: JavaScript
and TypeScript files must match what `pnpm format` writes. The rules and the
format settings live in the root `biome.jsonc`; packages with import
boundaries add a nested `biome.jsonc`. `pnpm lint:fix` formats and applies the
safe fixes in one go.

When a finding is intentional, suppress it on the line with
`// biome-ignore lint/<group>/<rule>: <reason>`, and give a reason a reviewer can
check.

The commit that first formatted the code is listed in `.git-blame-ignore-revs`.
GitHub's blame view skips it on its own; for `git blame` on your machine, run
`git config blame.ignoreRevsFile .git-blame-ignore-revs` once.

## Styling And Themes

CSS entry points and theme authoring are documented in
[`packages/ratio-ui/docs`](packages/ratio-ui/docs). When adding theme tokens,
document the intended role and update stories or docs that help reviewers see
the change.

## Changesets

Run `pnpm changeset` for changes that should publish a new package version:

- new public components or exports
- changed component behavior or styling
- package dependency or peer dependency changes
- fixes that consumers receive through npm

Documentation-only changes, Storybook-only examples, tests, and internal cleanup
usually do not need a changeset.

## Commit Messages

Use small, descriptive commits. We prefer a lightweight, readable style:

- `Docs: Add contribution guidelines`
- `Fix: Correct README package paths`
- `Feature: Add CodeBlock`
- `Chore: Update dependency workflow`

Scopes are optional. Use one when it adds clarity, such as `Docs(next): Clarify
wrapper usage`, `Chore(deps): Bump Storybook`, or `CI: Add publish workflow`.

Commit messages do not drive releases in this repository. Use Changesets to
describe package changes that should be published.

## Pull Request Checklist

- [ ] The change has been discussed and agreed on before the pull request was opened.
- [ ] The relevant Storybook stories cover the changed states.
- [ ] `pnpm lint` passes, or `pnpm lint <path>` passes for a narrow change.
- [ ] `pnpm typecheck` passes.
- [ ] `pnpm test` passes when behavior is affected.
- [ ] `pnpm build` passes when exports, CSS entry points, package config, or type output changed.
- [ ] A changeset is included when the change should be released.
