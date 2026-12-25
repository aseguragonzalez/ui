# CLAUDE.md

`@aseguragonzalez/ui`, a public React design system on npm. Scripts are in `package.json`; architecture, the layer
responsibilities and how to add a primitive or composite are in [docs/contributing.md](docs/contributing.md).

## Development environment

Run everything inside the devcontainer (`devcontainer exec --workspace-folder . npm run <script>`): it pins Node 26,
the major CI uses, and ships the Playwright Chromium that `test:storybook` needs; the host's Node can drift and break
`engines`. The devcontainer publishes host port 6006 (Storybook), so only one ui container can run at a time across
worktrees.

## Shipped docs and commit types

`package.json` `files` publishes `docs/*.md` (except `contributing.md`), `docs/patterns/` and `docs/examples/` (except
the test), so consumers and the Claude Code plugin read the docs of the version they installed. `docs/examples/`
imports `@aseguragonzalez/ui` like a consumer: `tsconfig.docs.json` (part of `tsc -b` in `npm run build`) and a Vitest
alias resolve it to `src/index.ts`. When a component's API changes, update the docs and examples in the same PR.

semantic-release releases only on `feat`, `fix`, `perf` or a breaking change, and not on `fix`/`perf` scoped `deps` or
`deps-dev` (`.releaserc.json`), so the PR title type has to match what ships:

- `fix:` for changes to shipped docs or examples, so they reach npm.
- `docs:` for `README.md`, `CLAUDE.md`, `CONTRIBUTING.md` and `docs/contributing.md`. npm always packs the README, but
  a README-only change waits for the next release.
- `chore:` for `.claude/`, tooling, and the Claude Code plugin (`.claude-plugin/`, `claude-plugin/`), which installs
  from GitHub, not npm. Bump `claude-plugin/.claude-plugin/plugin.json` `version` whenever its skill changes: installed
  plugins are cached by version.

## Constraints

- Lower layers never import from higher ones (tokens → primitives → components → patterns; stories excepted), so a
  primitive stays usable on its own and the modules have no import cycles. No lint rule enforces it yet.
- Components reference only semantic tokens (`--ds-color-*`, `--ds-space-*`), never `--ds-palette-*`: the dark theme
  maps the palette differently, and consumers theme by overriding semantic tokens.
- After adding or removing a CSS Module class, run `npm run types:css`: class names are typed and `tsc` fails until
  the `.d.ts` is regenerated.
- Accessibility checks fail rather than warn: jest-axe runs with color contrast enabled (`src/test/setup.ts`) and
  Storybook's a11y addon runs with `test: 'error'` (`.storybook/preview.ts`). Every component test covers its
  significant states with an axe audit. Default UI strings, stories and examples are in English.
- Tree shaking depends on `preserveModules` (one JS module per source module) and `"sideEffects": ["**/*.css"]`: a
  single bundled file can't be tree-shaken, because top-level `forwardRef()` calls and `displayName` assignments count
  as side effects. CI checks it with `scripts/check-tree-shaking.mjs` after the build, and `scripts/verify-package.mjs`
  loads both entry points (see `src/styles.css` for the CommonJS bug it guards).
