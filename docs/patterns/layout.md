# Layout and navigation

`AppShell` lays out the page: an optional `sidebar`, an optional `navbar`, the page in a `<main>` and an optional
`footer`. It fills the viewport (`100dvh`) and scrolls only the main area. Put `PageLayout` inside it to cap the
content width and space its children.

Examples: [`examples/layout/app-shell.tsx`](../examples/layout/app-shell.tsx) (application: `Sidebar` + `Navbar`
sharing the mobile menu), [`examples/layout/site-navbar.tsx`](../examples/layout/site-navbar.tsx) (content site:
`Navbar` only), [`examples/layout/side-panel.tsx`](../examples/layout/side-panel.tsx) (a `Sheet` side panel opened
from an `IconButton`).

## Pick the navigation

| Context | Components |
|---|---|
| Application with persistent navigation (dashboard, admin) | `AppShell` with `sidebar={<Sidebar …/>}` and `navbar={<Navbar …/>}` |
| Content or marketing site | `AppShell` with `navbar={<Navbar items={…} />}` |
| Sections inside a page (settings, account) | `SideNav`, with `layout="list"` as the index page on mobile |
| Where the current page sits in a hierarchy | `Breadcrumb` above the page heading |
| Login, sign-up, password reset | `AuthLayout` |
| A panel beside the page (help, details, a chat) reachable from anywhere | `Sheet`, opened from an `IconButton` |

`AppShell` picks its grid from the slots it gets (`variant` overrides it). Its `footer` renders after `<main>` as
the `contentinfo` landmark.

## Items

```ts
interface SidebarItem {
  key: string;
  label: string;
  icon?: React.ReactNode;   // shown alone when the sidebar is collapsed; the label becomes its aria-label
  href?: string;
  isActive?: boolean;       // aria-current="page"
  onClick?: () => void;
}

interface NavItem {         // Navbar
  key: string;
  label: string;
  href?: string;
  isActive?: boolean;
  onClick?: () => void;
}

interface BreadcrumbItem { label: string; href?: string }   // the last item is the current page

interface SideNavGroup { key: string; heading?: string; items: { key: string; label: string; href: string; icon?: React.ReactNode }[] }
```

Derive `isActive` from the router's current path. `SideNav` does it for you from `activePath` (prefix match by
default, longest `href` wins; `match="exact"` for equality).

`Sidebar` slots: `logo` stays visible when collapsed (brand icon), `header` hides when collapsed (product name),
`footer` is pinned to the bottom above the collapse button. `Navbar` slots: `brand` on the left, `items` in the
middle, `actions` on the right.

## Desktop and mobile

Below 768px:

- `Sidebar` is hidden and opens as a drawer (portal with a backdrop and a close button). It has **no button of its
  own to open it**. Control it with `isMobileOpen`/`onMobileOpenChange` and pass the same state to the `Navbar`,
  whose menu button then opens the drawer, as the app-shell example does.
- `Navbar` hides `items` behind its menu button and **hides `actions`**. Move anything in `actions` (sign out,
  account) somewhere reachable on mobile, such as the `Sidebar` `footer` (app-shell example) or, with no Sidebar, extra `items` on mobile (site-navbar example).

On desktop, `Sidebar` collapses to an icon rail with its own button; `defaultCollapsed` or
`isCollapsed`/`onCollapsedChange` set that state.

## Side panel (`Sheet`)

`Sheet` is a panel fixed to one edge of the viewport, with a header (`title`, your `actions` and a close button), a
body that scrolls on its own and an optional `footer` pinned to the bottom (it adds the device's bottom safe area).

```tsx
<IconButton icon={<HelpIcon />} label="Help" tooltip onClick={() => setOpen(true)} />

<Sheet
  open={open}
  onClose={() => setOpen(false)}
  title="Help"
  actions={<IconButton icon={<ExpandIcon />} label="Open in full page" onClick={openFullPage} />}
  footer={<MessageForm />}
  initialFocusRef={messageRef}
  offsetTop="4rem"   // leave a fixed navbar visible
>
  …
</Sheet>
```

- Non-modal by default: the page behind stays usable, focus can move between the page and the sheet, and Escape
  closes it while the focus is in it. `modal` adds a backdrop (a click on it closes), traps Tab and stops the page from
  scrolling.
- `side`: `'right'` (default) or `'left'`. `width`: any CSS width, default `'25rem'`, never wider than the viewport.
- On small screens make it a full-screen modal: `modal={isMobile}` and `width={isMobile ? '100%' : '25rem'}` (the
  side-panel example).
- Focus goes to `initialFocusRef`, or to the first focusable element (your first action); on close it returns to the
  element that had it, unless the user had already moved it to the page.
- It renders nothing while `open` is false: keep the state you want to survive a close (a draft, a scroll position)
  outside it. `closeLabel` names the close button (default `'Close'`).

## Router links

`Sidebar`, `Navbar`, `Breadcrumb`, `SideNav` and `Link` render an `href` as a plain `<a>`, which reloads a
single-page application. Pass `linkComponent` to render it through the router's link. It receives `href`,
`className`, `children`, `onClick`, `aria-current`, `aria-label` and `title` (`LinkComponentProps`), so a React
Router adapter only maps `href` to `to`:

```tsx
import { Link as RouterLink } from 'react-router';
import type { LinkComponent } from '@aseguragonzalez/ui';

export const RouterLinkAdapter: LinkComponent = ({ href, ...rest }) => <RouterLink to={href} {...rest} />;

<Sidebar items={items} linkComponent={RouterLinkAdapter} />
<Link href="/settings" linkComponent={RouterLinkAdapter}>Settings</Link>
```

Items without an `href` render as an `<a>` with no `href` that runs their `onClick`.

## Gotchas

- Two navigation landmarks on one page need different `aria-label`s. The defaults are `'Sidebar navigation'`,
  `'Main navigation'` (`Navbar`), `'Section navigation'` (`SideNav`) and `'Breadcrumb'`.
- Built-in labels are English. Localize them with `Sidebar`'s `closeLabel`, `collapseLabel` and `expandLabel`,
  `Navbar`'s `openMenuLabel`, `closeMenuLabel` and `menuLabel` (the mobile menu landmark, `` `${aria-label} — menu` ``
  by default), and each component's `aria-label`. `AuthLayout` takes `tagline` and `brandingLabel`.
- `Navbar`'s `sticky` sets `position: sticky; top: 0`. Inside `AppShell` it isn't needed: only the main area scrolls.
