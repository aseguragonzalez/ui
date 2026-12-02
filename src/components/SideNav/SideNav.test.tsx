import { createRef } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { SideNav } from './SideNav';
import type { SideNavGroup } from './SideNav';
import { RouterLink } from '../../test/RouterLink';

const groups: SideNavGroup[] = [
  {
    key: 'personal',
    heading: 'Personal',
    items: [
      { key: 'profile', label: 'Profile', href: '/settings/profile' },
      { key: 'security', label: 'Security', href: '/settings/security' },
    ],
  },
  {
    key: 'org',
    heading: 'Organization',
    items: [
      { key: 'members', label: 'Members', href: '/settings/members' },
      { key: 'billing', label: 'Billing', href: '/settings/billing' },
    ],
  },
];

const current = () => screen.queryAllByRole('link').filter((l) => l.hasAttribute('aria-current'));

describe('SideNav', () => {
  describe('root', () => {
    it('renders a nav labelled "Section navigation" by default', () => {
      render(<SideNav groups={groups} />);
      expect(screen.getByRole('navigation', { name: 'Section navigation' })).toBeInTheDocument();
    });

    it('uses a custom aria-label', () => {
      render(<SideNav groups={groups} aria-label="Settings" />);
      expect(screen.getByRole('navigation', { name: 'Settings' })).toBeInTheDocument();
    });

    it('merges className and spreads native props', () => {
      render(<SideNav groups={groups} className="extra" data-testid="nav" id="side" />);
      const nav = screen.getByTestId('nav');
      expect(nav).toHaveClass('extra');
      expect(nav.className.split(' ').length).toBeGreaterThan(1);
      expect(nav).toHaveAttribute('id', 'side');
    });

    it('forwards the ref to the nav element', () => {
      const ref = createRef<HTMLElement>();
      render(<SideNav groups={groups} ref={ref} />);
      expect(ref.current).toBe(screen.getByRole('navigation'));
    });
  });

  describe('groups', () => {
    it('renders each heading and a list labelled by it', () => {
      render(<SideNav groups={groups} />);
      const list = screen.getByRole('list', { name: 'Personal' });
      const heading = screen.getByText('Personal');
      expect(list).toHaveAttribute('aria-labelledby', heading.id);
      expect(heading.id).not.toBe('');
      expect(within(list).getAllByRole('link').map((l) => l.textContent)).toEqual(['Profile', 'Security']);
      expect(within(screen.getByRole('list', { name: 'Organization' })).getAllByRole('link')).toHaveLength(2);
    });

    it('renders a group without heading as an unlabelled list', () => {
      render(<SideNav groups={[{ key: 'a', items: [{ key: 'x', label: 'X', href: '/x' }] }]} />);
      const list = screen.getByRole('list');
      expect(list).not.toHaveAttribute('aria-labelledby');
      expect(list).not.toHaveAttribute('aria-label');
    });

    it('renders no links for empty groups', () => {
      render(<SideNav groups={[]} />);
      expect(screen.queryAllByRole('link')).toHaveLength(0);
    });

    it('renders items as links with their href and icon', () => {
      render(
        <SideNav
          groups={[{ key: 'a', items: [{ key: 'x', label: 'X', href: '/x', icon: <i data-testid="icon" /> }] }]}
        />,
      );
      expect(screen.getByRole('link', { name: 'X' })).toHaveAttribute('href', '/x');
      expect(screen.getByTestId('icon')).toBeInTheDocument();
    });

    it('renders links through linkComponent', () => {
      render(<SideNav groups={groups} linkComponent={RouterLink} />);
      const link = screen.getByRole('link', { name: 'Profile' });
      expect(link).toHaveAttribute('data-router-link');
      expect(link).toHaveAttribute('href', '#/settings/profile');
    });

    it('keeps aria-current on links rendered through linkComponent', () => {
      render(<SideNav groups={groups} linkComponent={RouterLink} activePath="/settings/profile" />);
      expect(screen.getByRole('link', { name: 'Profile' })).toHaveAttribute('aria-current', 'page');
    });
  });

  describe('active item', () => {
    it('marks nothing without activePath', () => {
      render(<SideNav groups={groups} />);
      expect(current()).toHaveLength(0);
    });

    it('marks the link whose href equals activePath', () => {
      render(<SideNav groups={groups} activePath="/settings/security" />);
      expect(current()).toEqual([screen.getByRole('link', { name: 'Security' })]);
      expect(current()[0]).toHaveAttribute('aria-current', 'page');
    });

    it('keeps an item active on a nested path by prefix', () => {
      render(<SideNav groups={groups} activePath="/settings/security/two-factor" />);
      expect(current()).toEqual([screen.getByRole('link', { name: 'Security' })]);
    });

    it('does not match a path that only shares a string prefix', () => {
      render(<SideNav groups={groups} activePath="/settings/securityx" />);
      expect(current()).toHaveLength(0);
    });

    it('marks a root href only on the root path', () => {
      const withRoot: SideNavGroup[] = [
        {
          key: 'g',
          items: [
            { key: 'home', label: 'Home', href: '/' },
            { key: 'security', label: 'Security', href: '/settings/security' },
          ],
        },
      ];
      const { rerender } = render(<SideNav groups={withRoot} activePath="/" />);
      expect(current()).toEqual([screen.getByRole('link', { name: 'Home' })]);
      rerender(<SideNav groups={withRoot} activePath="/inbox" />);
      expect(current()).toHaveLength(0);
      rerender(<SideNav groups={withRoot} activePath="/settings/security" />);
      expect(current()).toEqual([screen.getByRole('link', { name: 'Security' })]);
    });

    it('labels a group list when its key has whitespace', () => {
      const spaced: SideNavGroup[] = [
        { key: 'my group', heading: 'Personal', items: [{ key: 'p', label: 'Profile', href: '/p' }] },
      ];
      render(<SideNav groups={spaced} />);
      expect(screen.getByRole('list', { name: 'Personal' })).toBeInTheDocument();
    });

    it('marks only the longest matching href', () => {
      const nested: SideNavGroup[] = [
        {
          key: 'g',
          items: [
            { key: 'settings', label: 'Settings', href: '/settings' },
            { key: 'security', label: 'Security', href: '/settings/security' },
          ],
        },
      ];
      render(<SideNav groups={nested} activePath="/settings/security/2fa" />);
      expect(current()).toEqual([screen.getByRole('link', { name: 'Security' })]);
    });

    it('marks the shorter href when only it matches', () => {
      const nested: SideNavGroup[] = [
        {
          key: 'g',
          items: [
            { key: 'settings', label: 'Settings', href: '/settings' },
            { key: 'security', label: 'Security', href: '/settings/security' },
          ],
        },
      ];
      render(<SideNav groups={nested} activePath="/settings/other" />);
      expect(current()).toEqual([screen.getByRole('link', { name: 'Settings' })]);
    });

    it('ignores query string and hash in activePath', () => {
      const { rerender } = render(<SideNav groups={groups} activePath="/settings/security?tab=1" />);
      expect(current()).toEqual([screen.getByRole('link', { name: 'Security' })]);
      rerender(<SideNav groups={groups} activePath="/settings/billing#invoices" />);
      expect(current()).toEqual([screen.getByRole('link', { name: 'Billing' })]);
    });

    it('ignores trailing slashes', () => {
      const { rerender } = render(<SideNav groups={groups} activePath="/settings/security/" />);
      expect(current()).toEqual([screen.getByRole('link', { name: 'Security' })]);
      const slashed: SideNavGroup[] = [{ key: 'g', items: [{ key: 's', label: 'S', href: '/settings/security/' }] }];
      rerender(<SideNav groups={slashed} activePath="/settings/security/x" />);
      expect(current()).toEqual([screen.getByRole('link', { name: 'S' })]);
    });

    it('match="exact" marks only equal paths', () => {
      const { rerender } = render(<SideNav groups={groups} match="exact" activePath="/settings/security/two-factor" />);
      expect(current()).toHaveLength(0);
      rerender(<SideNav groups={groups} match="exact" activePath="/settings/security" />);
      expect(current()).toEqual([screen.getByRole('link', { name: 'Security' })]);
    });
  });

  describe('layouts', () => {
    it('renders every item in the nav layout', () => {
      render(<SideNav groups={groups} layout="nav" />);
      expect(screen.getAllByRole('link')).toHaveLength(4);
    });

    it('renders every item in the list layout with the chevron hidden from the accessibility tree', () => {
      const { container } = render(<SideNav groups={groups} layout="list" activePath="/settings/profile" />);
      expect(screen.getAllByRole('link')).toHaveLength(4);
      const hidden = container.querySelectorAll('[aria-hidden="true"]');
      expect(hidden.length).toBeGreaterThanOrEqual(4);
      screen.getAllByRole('link').forEach((link) => {
        expect(link.querySelector('[aria-hidden="true"]')).not.toBeNull();
        expect(link).toHaveAccessibleName(link.textContent ?? '');
      });
      expect(current()).toEqual([screen.getByRole('link', { name: 'Profile' })]);
    });
  });

  describe('keyboard', () => {
    it.each(['nav', 'list'] as const)('Tab moves through the links in order in the %s layout', async (layout) => {
      const user = userEvent.setup();
      render(<SideNav groups={groups} layout={layout} />);
      for (const name of ['Profile', 'Security', 'Members', 'Billing']) {
        await user.tab();
        expect(screen.getByRole('link', { name })).toHaveFocus();
      }
    });
  });

  describe('a11y — axe', () => {
    it('has no violations — nav layout', async () => {
      const { container } = render(<SideNav groups={groups} activePath="/settings/security/2fa" />);
      expect(await axe(container)).toHaveNoViolations();
    });

    it('has no violations — list layout', async () => {
      const { container } = render(<SideNav groups={groups} layout="list" activePath="/settings/security" />);
      expect(await axe(container)).toHaveNoViolations();
    });

    it('has no violations — group without heading', async () => {
      const { container } = render(
        <SideNav groups={[{ key: 'a', items: [{ key: 'x', label: 'X', href: '/x' }] }]} />,
      );
      expect(await axe(container)).toHaveNoViolations();
    });
  });
});
