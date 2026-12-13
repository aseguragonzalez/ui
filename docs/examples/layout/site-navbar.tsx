import type { ReactNode } from 'react';
import { AppShell, Button, Navbar, PageLayout, type NavItem } from '@aseguragonzalez/ui';

const Wordmark = () => <span style={{ fontWeight: 700, fontSize: '1.1rem', letterSpacing: '-0.02em' }}>Acme</span>;

const NAV_ITEMS: NavItem[] = [
  { key: 'product', label: 'Product', href: '/product' },
  { key: 'pricing', label: 'Pricing', href: '/pricing' },
  { key: 'docs', label: 'Docs', href: '/docs', isActive: true },
  { key: 'blog', label: 'Blog', href: '/blog' },
];

// Content site: top navigation only. Below 768px the items move into the Navbar's menu, but `actions` are hidden,
// so anything only reachable from `actions` needs another way in on mobile (here, the hero's call to action).
export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell
      navbar={
        <Navbar
          brand={<Wordmark />}
          items={NAV_ITEMS}
          actions={
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <Button variant="ghost" size="sm">
                Sign in
              </Button>
              <Button size="sm">Start free</Button>
            </div>
          }
          aria-label="Site"
        />
      }
      footer={<small>© Acme</small>}
    >
      <PageLayout>{children}</PageLayout>
    </AppShell>
  );
}
