import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { SideNav } from './SideNav';
import type { SideNavGroup } from './SideNav';
import { RouterLink } from '../../test/RouterLink';

const meta: Meta<typeof SideNav> = {
  title: 'Components/SideNav',
  component: SideNav,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof SideNav>;

const settingsGroups: SideNavGroup[] = [
  {
    key: 'personal',
    heading: 'Personal',
    items: [
      { key: 'profile', label: 'Profile', href: '/settings/profile' },
      { key: 'security', label: 'Security', href: '/settings/security' },
      { key: 'notifications', label: 'Notifications', href: '/settings/notifications' },
    ],
  },
  {
    key: 'organization',
    heading: 'Organization',
    items: [
      { key: 'members', label: 'Members', href: '/settings/members' },
      { key: 'billing', label: 'Billing', href: '/settings/billing' },
    ],
  },
];

export const Grouped: Story = {
  args: { groups: settingsGroups, activePath: '/settings/profile', 'aria-label': 'Settings' },
  render: (args) => (
    <div style={{ width: 240 }}>
      <SideNav {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('list', { name: 'Personal' })).toBeInTheDocument();
    await expect(canvas.getByRole('list', { name: 'Organization' })).toBeInTheDocument();
    await expect(canvas.getByRole('link', { name: 'Profile' })).toHaveAttribute('aria-current', 'page');
  },
};

export const PrefixActive: Story = {
  args: { groups: settingsGroups, activePath: '/settings/security/two-factor', 'aria-label': 'Settings' },
  render: (args) => (
    <div style={{ width: 240 }}>
      <SideNav {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('link', { name: 'Security' })).toHaveAttribute('aria-current', 'page');
    await expect(canvas.getByRole('link', { name: 'Profile' })).not.toHaveAttribute('aria-current');
  },
};

export const ListLayout: Story = {
  args: { groups: settingsGroups, layout: 'list', 'aria-label': 'Settings' },
  render: (args) => (
    <div style={{ maxWidth: 480 }}>
      <SideNav {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('link')).toHaveLength(5);
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Profile' })).toHaveFocus();
  },
};

export const WithRouterLink: Story = {
  args: { groups: settingsGroups, activePath: '/settings/members', linkComponent: RouterLink, 'aria-label': 'Settings' },
  render: (args) => (
    <div style={{ width: 240 }}>
      <SideNav {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const members = canvas.getByRole('link', { name: 'Members' });
    await expect(members).toHaveAttribute('aria-current', 'page');
    await expect(members).toHaveAttribute('data-router-link');
  },
};
