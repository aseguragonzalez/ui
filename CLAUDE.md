# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development environment

**All work happens inside the devcontainer** (`.devcontainer/devcontainer.json`). It pins Node 22, the same major CI uses, and ships the Playwright Chromium browser needed by `test:storybook`. Start it once with:

```bash
devcontainer up --workspace-folder .
```

Then run every command below through it:

```bash
devcontainer exec --workspace-folder . npm run <script>
```

The host may also have Node/npm installed, but don't rely on it — its version can drift from CI and break `engines` constraints. `gh` is the exception: it always runs on the host, never inside the devcontainer.

## Commands

```bash
npm run dev                                   # Storybook dev server → http://localhost:6006
npm test                                      # Unit + axe tests (jsdom)
npm run test:watch                            # Unit tests in watch mode
npm run test:storybook                        # Storybook interaction tests (Playwright/Chromium)
npm run test:all                              # All test projects
npx vitest run src/primitives/Button          # Single component tests
npm run build                                 # types:css → tsc → vite → d.ts emit → tokens.css copy (outputs dist/)
npm run lint                                  # ESLint (flat config)
npm run types:css                             # Regenerate CSS Module .d.ts files after editing .module.css
```

Run `types:css` whenever a CSS Module class name is added or removed — TypeScript will error until the `.d.ts` is regenerated.

## Shipped docs and commit types

`package.json` `files` publishes `docs/*.md` (except `contributing.md`), `docs/patterns/` and `docs/examples/` (except the test), so consumers and the Claude Code plugin read the docs of the version they installed. `docs/examples/` imports `@aseguragonzalez/ui` like a consumer: `tsconfig.docs.json` (part of `tsc -b` in `npm run build`) and a Vitest alias resolve it to `src/index.ts`. When a component's API changes, update the docs and examples in the same PR.

semantic-release releases only on `feat`, `fix`, `perf` or a breaking change (`.releaserc.json`), so the PR title type has to match what ships:

- `fix:` for changes to shipped docs or examples, so they reach npm.
- `docs:` for `README.md`, `CLAUDE.md`, `CONTRIBUTING.md` and `docs/contributing.md`. npm always packs the README, but a README-only change waits for the next release.
- `chore:` for `.claude/`, tooling, and the Claude Code plugin (`.claude-plugin/`, `claude-plugin/`), which installs from GitHub, not npm. Bump `claude-plugin/.claude-plugin/plugin.json` `version` whenever its skill changes: installed plugins are cached by version.

## Architecture

### Layer hierarchy

```
src/tokens/          CSS Custom Properties (primitive scale + semantic tokens)
src/primitives/      Atomic wrappers around HTML5 elements
src/components/      Composites (field = primitive + Label + Hint + ErrorMessage) + layout/charts
src/patterns/        Full-page compositions (reusable ones such as AuthLayout are exported; story-only examples are not)
```

**Hard rule:** lower layers never import from higher ones. Primitives never import from `components/`. Violating this breaks the dependency graph.

### Primitives

One folder per component (`Button/Button.tsx`, `Button.module.css`, `Button.test.tsx`, `Button.stories.tsx`). Every primitive:

- Extends `React.ComponentPropsWithoutRef<'element'>` and spreads all native props
- Uses `forwardRef`
- References only semantic tokens (`--ds-color-*`, `--ds-space-*`) in CSS — never the primitive palette (`--ds-palette-*`)
- Has a `:focus-visible` rule using `--ds-focus-ring-width`, `--ds-focus-ring-offset`, `--ds-focus-ring-color`

### Composites (form fields)

Every field composite (`TextField`, `SelectField`, `RadioGroup`, etc.) uses `useFieldIds` from `src/components/shared/useFieldIds.ts`:

```ts
const { id, hintId, errorId, describedBy } = useFieldIds({ inputId, hint, error });
```

This hook wraps React's `useId()` to auto-generate stable IDs and derives `aria-describedby` by joining `hintId` and `errorId`. The pattern ensures consistent ARIA wiring across all field composites without manual ID management.

Fields show either `hint` or `error`, never both simultaneously. Error takes precedence.

### CSS token strategy

Two layers in `src/tokens/tokens.css`:

1. **Primitive scale** (`--ds-palette-*`, `--ds-space-*`, `--ds-font-size-*`, etc.) — raw values that components never reference directly.
2. **Semantic tokens** (`--ds-color-action-primary`, `--ds-color-input-border`, etc.) — map to primitives and are the only tokens components use.

Consumers override semantic tokens in `:root` (after importing the stylesheet) to theme the entire library. Overriding a palette token also reaches components through the semantic tokens mapped to it, but the dark theme maps differently, so the docs steer consumers to semantic tokens.

Document-level rules (box-sizing, body typography, the reduced-motion override) live in `src/tokens/base.css`, not `tokens.css`, so the published `./tokens.css` subpath stays custom properties only. Both are pulled in by `src/styles.css` (a single import in `src/index.ts`, to work around a Vite bug with consecutive CSS imports in the CJS output) and bundled into `dist/index.css`.

### CSS Modules

Class names are typed. After editing any `.module.css` file, run `npm run types:css` or the build will fail. Class composition is done in TypeScript (array filter + join), not CSS nesting.

### Test setup

Two Vitest projects defined in `vite.config.ts`:
- **unit** — jsdom environment, runs `src/**/*.test.tsx` and `docs/examples/examples.test.tsx` (every shipped example renders and passes axe)
- **storybook** — Playwright/Chromium, runs Storybook interaction tests

`src/test/setup.ts` configures jest-axe with color-contrast checks enabled. Every component test suite must include an axe audit for each significant state. Axe runs in `error` mode — violations fail the suite, they do not warn.

### Accessibility conventions

- Default labels and UI strings are in **English** (`"Loading..."`, `"Close alert"`, etc.). All stories and documentation examples must also be in English.
- `ToastProvider` must wrap the app root to use `useToast`. It injects an `aria-live` region via a portal.
- `Modal` traps focus and restores it on close — do not manage focus manually inside modals.
- `ErrorMessage` does not use `role="alert"`. Errors are surfaced via `aria-invalid` + `aria-describedby` on the input.

### Build output

```
dist/index.js       ESM entry (re-exports one module per source file)
dist/index.cjs      CommonJS entry (same layout, *.cjs)
dist/index.d.ts     TypeScript declarations
dist/index.css      Tokens + all component styles
dist/tokens.css     CSS Custom Properties only
```

`cssCodeSplit: false` in Vite config — all styles land in a single `index.css`. React and react-dom are externalized (peer dependencies).

`preserveModules: true` emits one JS module per source module, and `package.json` declares `"sideEffects": ["**/*.css"]`, so consumers' bundlers drop components they don't import. A single bundled file can't be tree-shaken: top-level `forwardRef()` calls and `displayName` assignments count as side effects. CI guards this with `scripts/check-tree-shaking.mjs` (run after `npm run build`), and `scripts/verify-package.mjs` loads both entry points.
