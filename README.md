# Design System

Accessible, themeable React component library. WCAG 2.1 AA out of the box, zero runtime dependencies, CSS Custom Properties theming.

## Install

```bash
npm install @aseguragonzalez/ui
```

## Setup

Import the stylesheet once at your app entry point:

```tsx
import '@aseguragonzalez/ui/index.css';
```

Wrap your app with `ToastProvider` if you use toast notifications:

```tsx
import { ToastProvider } from '@aseguragonzalez/ui';

function App() {
  return (
    <ToastProvider>
      <YourApp />
    </ToastProvider>
  );
}
```

## Claude Code plugin

This repository is also a Claude Code plugin marketplace. Its `aseguragonzalez-ui` plugin adds a skill that tells Claude which of the guides, examples and type declarations shipped in `node_modules/@aseguragonzalez/ui` to read when it builds forms, page shells, tables, charts or feedback, including in a repository with no UI yet.

A product repository declares it in its committed `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "aseguragonzalez-ui": {
      "source": { "source": "github", "repo": "aseguragonzalez/ui" }
    }
  },
  "enabledPlugins": {
    "aseguragonzalez-ui@aseguragonzalez-ui": true
  }
}
```

The settings apply once the folder is trusted. Each clone installs the plugin once:

```bash
claude plugin install aseguragonzalez-ui@aseguragonzalez-ui --scope project
```

The skill reads the docs from the installed package, so they match the version the repository depends on. Its eval suite is in `claude-plugin/evals/` (`claude plugin eval ./claude-plugin --scaffold --allow-tools Write Edit`; it runs each case with and without the plugin).

## Usage

```tsx
import { Button, EmailField, TextField } from '@aseguragonzalez/ui';

function ContactForm() {
  return (
    <form>
      <TextField label="Name" placeholder="Your name" required />
      <EmailField label="Email" />
      <Button variant="primary" type="submit">Send</Button>
    </form>
  );
}
```

## What's included

**Primitives** — atomic wrappers around HTML5 elements: `Button`, `TextInput`, `Checkbox`, `Select`, `Toggle`, `Heading`, `Text`, `Label`, `Alert`, `Badge`, `Spinner`, `ProgressBar`, `Tabs`, `Tooltip`, `Modal`, `Toast`, and more.

**Composites** — primitives combined with `Label`, `Hint`, and `ErrorMessage` for complete, accessible form fields: `TextField`, `TextAreaField`, `CheckboxField`, `CheckboxGroup`, `SelectField`, `RadioGroup`, `ToggleField`, `PasswordField`, `DateField`, and more.

**Layout** — `AppShell`, `PageLayout`, `Navbar`, `Sidebar`, `SideNav`, `Breadcrumb`, `Stack`, `Grid`, `Container`, `Section`, `Card`, `Banner`, `Carousel`, and the `AuthLayout` pattern.

**Theme** — `ThemeProvider` and `useTheme` for a persisted light/dark/system choice.

**Charts** — `BarChart`, `LineChart`, `DonutChart`, `ScatterPlot`, `RadarChart`.

**Data** — `DataTable` with generic typing, sorting, and an empty state.

## Theming

Override semantic CSS Custom Properties to match your brand — no class overrides needed:

```css
:root {
  --ds-color-action-primary:       #7c3aed;
  --ds-color-action-primary-hover: #6d28d9;
  --ds-font-family-base:           'Inter', sans-serif;
}
```

See [docs/theming.md](docs/theming.md) for the full token reference.

## Documentation

| Guide | Description |
|---|---|
| [Getting started](docs/getting-started.md) | Installation, setup, first component |
| [Forms](docs/patterns/forms.md), [Layout](docs/patterns/layout.md), [Data table](docs/patterns/data-table.md), [Charts](docs/patterns/charts.md), [Feedback](docs/patterns/feedback.md) | One guide per kind of UI, with examples in [docs/examples](docs/examples) |
| [Theming](docs/theming.md) | Customize with CSS Custom Properties |
| [Accessibility](docs/accessibility.md) | WCAG 2.1 AA best practices |
| [Responsive design](docs/responsive-design.md) | Breakpoints, layout, mobile patterns |
| [UX guidelines](docs/ux-guidelines.md) | Forms, feedback, modals, tooltips |
| [Contributing](docs/contributing.md) | Architecture, scripts, adding components (not in the npm package) |

The npm package ships these guides and examples: they are in `node_modules/@aseguragonzalez/ui/docs/`, matching the installed version.

## Storybook

Every component has interactive controls, auto-generated docs, and a built-in accessibility audit:

```bash
npm run dev   # → http://localhost:6006
```

## Key principles

- **Accessibility first** — axe-core runs on every test in `error` mode; violations fail the suite
- **Zero runtime dependencies** — only `react` and `react-dom` as peer dependencies
- **CSS Custom Properties only** — theming never requires class overrides or build-time configuration
- **Strict TypeScript** — all public APIs fully typed; CSS Modules have generated `.d.ts` files
