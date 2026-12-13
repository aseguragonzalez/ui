---
type: llm
---

The files use the design system as its docs describe:

- The entry point imports `@aseguragonzalez/ui/index.css`.
- The shell uses `AppShell` with `Sidebar` and `Navbar`, and the two share `isMobileOpen`/`onMobileOpenChange` so the
  sidebar can open on mobile.
- The form uses composite fields (`EmailField`, `SelectField`), not `TextField` with a `type` or bare `TextInput`/`Select`.
- A `SelectField` with a `placeholder` starts at `''` (`defaultValue=""` or controlled state).
- Buttons inside the form that don't submit have `type="button"`.
- The table is a `DataTable` with a `caption`, a row type that satisfies `Record<string, unknown>`, and a `rowKey`.
- Visible strings are passed as props; no CSS overrides of the components' internal class names.
