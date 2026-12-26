# Responsive design

## Breakpoints

The design system uses four breakpoints:

| Name | Value | Typical target |
|---|---|---|
| `sm` | 480px | Large phones |
| `md` | 768px | Tablets |
| `lg` | 1024px | Laptops |
| `xl` | 1280px | Desktops |

The components switch at `md`: `Sidebar` and `Navbar` change below 768px, and `Grid`'s `cols={{ mobile, tablet, desktop }}` apply from 0, 768px and 1024px.

CSS Custom Properties cannot be used inside `@media` queries, so the breakpoints are reference values only. Use them directly in your CSS:

```css
.my-layout {
  display: grid;
  grid-template-columns: 1fr;
}

@media (min-width: 768px) {
  .my-layout {
    grid-template-columns: 1fr 1fr;
  }
}
```

## Application shell

Use `AppShell` with a `Sidebar` and a `Navbar`; it lays them out with CSS grid, so no margins or offsets are needed.
Below 768px (`md`) both components change:

- `Sidebar` becomes a drawer that only opens through `isMobileOpen`. Share that state with the `Navbar`
  (`isMobileOpen`/`onMobileOpenChange` on both) so the Navbar's menu button opens it.
- `Navbar` moves its `items` into its menu and hides `actions`; put mobile actions in the Sidebar's `footer`, or, without a Sidebar, add them to `items` on mobile (`examples/layout/site-navbar.tsx`).

[Layout and navigation](patterns/layout.md) and [`examples/layout/app-shell.tsx`](examples/layout/app-shell.tsx)
show the wiring. For section navigation inside a page, `SideNav` with `layout="list"` renders a full-width index
for mobile.

## Structural layout tokens

Adjust these tokens in your theme to change the global layout proportions:

```css
:root {
  --ds-layout-navbar-height:           3.5rem;   /* 56px */
  --ds-layout-sidebar-width:           15rem;    /* 240px */
  --ds-layout-sidebar-width-collapsed: 3.5rem;   /*  56px */
}
```

Any component or layout rule that references these tokens will update automatically.

## DataTable on small screens

`DataTable` wraps its `<table>` in a container that scrolls horizontally, so a wide table doesn't widen the page.
Columns have no class or visibility option; to show fewer columns on small screens, pass a different `columns`
array based on a media query.

## Responsive typography

The design system's font size tokens are fixed values (not fluid/clamp). For pages that need scaling typography, apply `clamp()` to the token:

```css
:root {
  --ds-font-size-md: clamp(0.875rem, 1vw + 0.5rem, 1rem);
}
```

Use `Heading`'s `size` (`'xl' | 'lg' | 'md' | 'sm' | 'xs'`) to change a heading's visual size without changing its
level:

```tsx
<Heading level={1} size={isMobile ? 'lg' : 'xl'}>
  Dashboard
</Heading>
```

## Touch targets

`Button` is 32px tall at `size="sm"`, 40px at `md` and 48px at `lg` (`IconButton` is the same size, square); checkboxes, radios and toggles are smaller than
that and rely on their label, which is part of the click target. For primary actions on touch screens prefer
`size="lg"` (WCAG 2.5.5 asks for 44px).

## Charts on small screens

Chart components (`BarChart`, `LineChart`, `DonutChart`, `RadarChart`, `ScatterPlot`) are SVG-based and scale to their container's width (`DonutChart` up to 200px). Their text scales with them, so give them a container that doesn't get too narrow, for example a `Grid` with one column on mobile:

```tsx
<Grid cols={{ mobile: 1, tablet: 2 }} gap={6}>
  <BarChart title="Sign-ups per month" series={series} />
  <LineChart title="Active users" series={activeUsers} />
</Grid>
```

On very narrow screens, consider rendering a summary table as a fallback instead of a chart.
