---
name: ui-design-system
description: Use when writing or changing React UI in a project that depends on @aseguragonzalez/ui, or when starting a new React app or proof of concept with that design system - forms, page shells and navigation, data tables, charts, toasts, alerts, modals, theming or dark mode. Tells you which of the package's shipped guides, examples and type declarations to read for the task.
---

# @aseguragonzalez/ui design system

The package ships its guides and type-checked, tested examples next to its code. Read them from there rather than
from memory: they match the installed version.

```
node_modules/@aseguragonzalez/ui/
  docs/
    getting-started.md      install, stylesheet import, providers, Next.js, package exports
    patterns/               forms.md, layout.md, data-table.md, charts.md, feedback.md
    examples/               forms/, layout/, data-table/, charts/, feedback/ (.tsx, importing the package)
    theming.md              semantic tokens, brand overrides, dark mode, ThemeProvider
    accessibility.md        labels, errors, keyboard, focus, landmarks
    ux-guidelines.md        which component for which situation, validation, loading states
    responsive-design.md    breakpoints, app shell on mobile, tables and charts on small screens
  dist/<layer>/<Name>/<Name>.d.ts   every component's props, with doc comments and defaults
                                    (layer: primitives, components or patterns)
```

If `docs/` is missing there, the installed version predates 1.9.1, the first with shipped docs: read them at
https://github.com/aseguragonzalez/ui/tree/main/docs, or suggest upgrading the package.

When the repository has no UI yet, start from `docs/getting-started.md` (entry point with the stylesheet import and
providers) and `docs/examples/layout/app-shell.tsx` (application shell); build pages from the examples of each
pattern. When it already has UI, follow its conventions first and use the docs for what it doesn't show.

## What to read for each task

| Task | Guide | Example |
| --- | --- | --- |
| New app or first page | `getting-started.md`, `patterns/layout.md` | `examples/layout/app-shell.tsx` or `site-navbar.tsx` |
| Form, settings panel, input screen | `patterns/forms.md`; `ux-guidelines.md` "Forms" | `examples/forms/` |
| Page shell, sidebar, navbar, breadcrumb, section nav, router links | `patterns/layout.md`; `responsive-design.md` | `examples/layout/` |
| Table or list view | `patterns/data-table.md` | `examples/data-table/` |
| Chart or metrics dashboard | `patterns/charts.md` | `examples/charts/` |
| Toast, alert, banner, confirmation modal, loading state | `patterns/feedback.md`; `ux-guidelines.md` | `examples/feedback/` |
| Brand colours, fonts, dark mode, theme switch | `theming.md` | - |
| Any component's props | its `.d.ts` under `dist/` | - |

## Where order matters

- The entry point imports `@aseguragonzalez/ui/index.css` before your own token overrides, so the overrides win.
- `ToastProvider` (when you use `useToast`) and `ThemeProvider` (when you use `useTheme`) wrap the components that call
  those hooks; both hooks throw outside their provider.

## Gotchas

- `TextField` has no `type` prop. Use `EmailField`, `PasswordField`, `NumberField`, `PhoneField`, `DateField`,
  `SearchField` or `FileField` for those inputs.
- `SelectField` with a `placeholder` selects the first option unless the value is `''`: pass `defaultValue=""` or
  start controlled state at `''`.
- `Button` has no default `type`; inside a form, every button that doesn't submit needs `type="button"`.
- Below 768px `Sidebar` opens only through `isMobileOpen` (it has no open button) and `Navbar` hides `actions`. Share
  `isMobileOpen`/`onMobileOpenChange` between them and move mobile actions into the Sidebar's `footer`
  (`examples/layout/app-shell.tsx`); with no Sidebar, add them to the Navbar's `items` on mobile
  (`examples/layout/site-navbar.tsx`).
- Navigation components render plain `<a>` elements; in a single-page app pass `linkComponent` with an adapter over
  the router's link (`patterns/layout.md`).
- A `DataTable` row `interface` must `extend Record<string, unknown>`; pass `rowKey`.
- Charts take no `style` prop; size them with `className` or their container.
- A token overridden in `:root` also wins under `data-theme="dark"` but not in the OS dark mode: give dark values in
  both selectors shown in `theming.md` "Dark mode".
- The package has no `'use client'` directive: in the Next.js App Router, use its components from Client Components.
- Built-in strings are English. Most have a prop (`closeLabel`, `dismissLabel`, `emptyMessage`, …); the `DataTable`
  sort announcement and the charts' empty state and legend label have none.
