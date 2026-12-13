import { useState, useSyncExternalStore, type ReactNode } from 'react';
import {
  AppShell,
  Avatar,
  Breadcrumb,
  Button,
  Navbar,
  PageLayout,
  Sidebar,
  type LinkComponent,
  type SidebarItem,
} from '@aseguragonzalez/ui';

const HomeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <path d="M10.707 2.293a1 1 0 0 0-1.414 0l-7 7A1 1 0 0 0 3 11h1v6a1 1 0 0 0 1 1h4v-5h2v5h4a1 1 0 0 0 1-1v-6h1a1 1 0 0 0 .707-1.707l-7-7Z" />
  </svg>
);

const UsersIcon = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <path d="M9 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM17 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 0 0-1.5-4.33A5 5 0 0 1 19 16v1h-6.07ZM6 11a5 5 0 0 1 5 5v1H1v-1a5 5 0 0 1 5-5Z" />
  </svg>
);

const LogoIcon = () => (
  <svg width="28" height="28" viewBox="0 0 32 32" fill="var(--ds-color-action-primary)" aria-hidden="true">
    <rect width="32" height="32" rx="8" />
    <path d="M8 16h16M16 8v16" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

const ITEMS = [
  { key: 'home', label: 'Home', icon: <HomeIcon />, href: '/' },
  { key: 'users', label: 'Users', icon: <UsersIcon />, href: '/users' },
];

// Sidebar and Navbar switch to their mobile layout below 768px.
const MOBILE = '(max-width: 767px)';
function useIsMobile() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(MOBILE);
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    },
    () => window.matchMedia(MOBILE).matches,
    () => false,
  );
}

interface AppLayoutProps {
  /** Current path, from the router (`useLocation().pathname` in React Router). */
  pathname: string;
  /** Adapter over the router's link; see docs/patterns/layout.md. */
  linkComponent?: LinkComponent;
  onSignOut: () => void;
  children: ReactNode;
}

export function AppLayout({ pathname, linkComponent, onSignOut, children }: AppLayoutProps) {
  // The Navbar's menu button is the only control that opens the Sidebar drawer on mobile.
  const [menuOpen, setMenuOpen] = useState(false);
  const isMobile = useIsMobile();

  const items: SidebarItem[] = ITEMS.map((item) => ({
    ...item,
    isActive: item.href === '/' ? pathname === '/' : pathname.startsWith(item.href),
  }));

  // Navbar hides `actions` below 768px, so on mobile they move into the drawer.
  const actions = (
    <Button type="button" variant="ghost" size="sm" onClick={onSignOut}>
      Sign out
    </Button>
  );

  return (
    <AppShell
      sidebar={
        <Sidebar
          aria-label="Main navigation"
          items={items}
          logo={<LogoIcon />}
          header="Acme Admin"
          footer={isMobile ? actions : <Avatar name="Ana Garcia" size="sm" />}
          linkComponent={linkComponent}
          isMobileOpen={menuOpen}
          onMobileOpenChange={setMenuOpen}
        />
      }
      navbar={
        <Navbar
          aria-label="Account"
          actions={actions}
          isMobileOpen={menuOpen}
          onMobileOpenChange={setMenuOpen}
        />
      }
    >
      <PageLayout>
        <Breadcrumb
          items={[{ label: 'Home', href: '/' }, { label: 'Users', href: '/users' }, { label: 'Details' }]}
          linkComponent={linkComponent}
        />
        {children}
      </PageLayout>
    </AppShell>
  );
}
