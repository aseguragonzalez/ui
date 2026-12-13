import { useSyncExternalStore, type ReactNode } from 'react';
import { AppShell, Button, Navbar, PageLayout, type NavItem } from '@aseguragonzalez/ui';

const Wordmark = () => <span style={{ fontWeight: 700, fontSize: '1.1rem', letterSpacing: '-0.02em' }}>Acme</span>;

const NAV_ITEMS: NavItem[] = [
  { key: 'product', label: 'Product', href: '/product' },
  { key: 'pricing', label: 'Pricing', href: '/pricing' },
  { key: 'docs', label: 'Docs', href: '/docs', isActive: true },
  { key: 'blog', label: 'Blog', href: '/blog' },
];

// Shown in `actions` on desktop. Navbar hides `actions` below 768px, so on mobile they become menu items instead.
const ACCOUNT_ITEMS: NavItem[] = [
  { key: 'sign-in', label: 'Sign in', href: '/sign-in' },
  { key: 'sign-up', label: 'Start free', href: '/sign-up' },
];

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

// Content site: top navigation only.
export function SiteLayout({ children }: { children: ReactNode }) {
  const isMobile = useIsMobile();

  const actions = (
    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
      <Button variant="ghost" size="sm" onClick={() => window.location.assign('/sign-in')}>
        Sign in
      </Button>
      <Button size="sm" onClick={() => window.location.assign('/sign-up')}>
        Start free
      </Button>
    </div>
  );

  return (
    <AppShell
      navbar={
        <Navbar
          brand={<Wordmark />}
          items={isMobile ? [...NAV_ITEMS, ...ACCOUNT_ITEMS] : NAV_ITEMS}
          actions={isMobile ? undefined : actions}
          aria-label="Site"
        />
      }
      footer={<small>© Acme</small>}
    >
      <PageLayout>{children}</PageLayout>
    </AppShell>
  );
}
