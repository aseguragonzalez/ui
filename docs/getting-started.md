# Getting started

## Prerequisites

- React 18 or 19 (`react` and `react-dom` are peer dependencies)
- A bundler that handles CSS imports (Vite, webpack, Next.js, …)

## Installation

```bash
npm install @aseguragonzalez/ui
```

## Import the stylesheet

Import it once, at the application entry point (`main.tsx`). It holds the design tokens, the base document styles and
every component's styles; without it the components render unstyled:

```tsx
import '@aseguragonzalez/ui/index.css';
```

If you only want the CSS custom properties, to style your own markup with the same tokens, import just those:

```css
@import '@aseguragonzalez/ui/tokens.css';
```

## Providers

Both are optional; add the ones you use, at the root:

- `ThemeProvider` adds a light/dark/system switch that persists in `localStorage` (see [Theming](theming.md#dark-mode)).
  Without it the theme follows the operating system.
- `ToastProvider` is required by `useToast` (see [Feedback](patterns/feedback.md)).

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, ToastProvider } from '@aseguragonzalez/ui';
import '@aseguragonzalez/ui/index.css';
import './theme.css'; // your token overrides, after the package stylesheet
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>,
);
```

## Your first form

Use the **composite** fields (`TextField`, `EmailField`, `SelectField`, …) rather than the bare primitives. They render
the label, hint and error and wire the ARIA attributes:

```tsx
import { useState } from 'react';
import { Button, EmailField, SelectField } from '@aseguragonzalez/ui';

function InviteForm() {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    // submit…
  }

  return (
    <form onSubmit={handleSubmit}>
      <EmailField label="Email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} required />
      <SelectField label="Role" value={role} onChange={(e) => setRole(e.target.value)} placeholder="Select a role" required>
        <option value="admin">Admin</option>
        <option value="viewer">Viewer</option>
      </SelectField>
      <Button variant="primary" type="submit">Send invitation</Button>
    </form>
  );
}
```

## TypeScript

The package ships its declarations. Component props extend the props of the element they render, so native
attributes type-check:

```tsx
<Button variant="primary" disabled aria-label="Save changes">Save</Button>
<TextField label="Search" autoComplete="off" spellCheck={false} />
```

Each component's props, with their doc comments and defaults, are in its declaration file under
`node_modules/@aseguragonzalez/ui/dist/` (for example `dist/components/TextField/TextField.d.ts`).

## Next.js

The package has no `'use client'` directive, and most components use React state or effects. In the App Router,
import them from Client Components (files that start with `'use client'`). `tokens.css` works anywhere.

## Package exports

| Import path | What you get |
|---|---|
| `@aseguragonzalez/ui` | Components, hooks and types (ESM and CommonJS) |
| `@aseguragonzalez/ui/index.css` | Tokens, base styles and every component's styles |
| `@aseguragonzalez/ui/tokens.css` | CSS custom properties only |

## Next steps

- [Forms](patterns/forms.md), [layout and navigation](patterns/layout.md), [data table](patterns/data-table.md),
  [charts](patterns/charts.md), [feedback](patterns/feedback.md): one guide per kind of UI, each with examples in
  [`examples/`](examples/)
- [Theming](theming.md): colours, typography and dark mode
- [Accessibility](accessibility.md) and [UX guidelines](ux-guidelines.md): which component to use and how
- [Responsive design](responsive-design.md): breakpoints and small screens
