// Renders every example the docs ship, so they keep compiling against src/ and passing axe.
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import type { ReactElement } from 'react';
import { ToastProvider } from '@aseguragonzalez/ui';
import { SessionsByChannelChart, SignupsChart } from './charts/bar-chart';
import { MetricsDashboard } from './charts/dashboard';
import { PlanDistributionChart, TrafficSourcesChart } from './charts/donut-chart';
import { RevenueChart } from './charts/line-chart';
import { PlanComparisonChart } from './charts/radar-chart';
import { ProductTable } from './data-table/data-table-basic';
import { OrdersTable } from './data-table/data-table-sortable';
import {
  DismissibleErrorAlert,
  InvitationSentAlert,
  ServiceDegradedAlert,
  TrialEndingAlert,
} from './feedback/alert-inline';
import { DeleteProjectButton, PublishButton } from './feedback/modal-confirm';
import { ExportButton, Providers, SaveSettingsButton } from './feedback/toast-usage';
import { InviteUserForm } from './forms/form-basic';
import { RegisterForm } from './forms/form-complete';
import { AppLayout } from './layout/app-shell';
import { HelpPanel, Providers as SidePanelProviders } from './layout/side-panel';
import { SiteLayout } from './layout/site-navbar';

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }),
  });
});

const done = () => Promise.resolve();

const examples: [string, ReactElement][] = [
  ['bar charts', <><SignupsChart /><SessionsByChannelChart /></>],
  ['dashboard', <MetricsDashboard />],
  ['donut charts', <><TrafficSourcesChart /><PlanDistributionChart /></>],
  ['line chart', <RevenueChart />],
  ['radar chart', <PlanComparisonChart />],
  ['product table', <ProductTable />],
  ['alerts', <><ServiceDegradedAlert /><DismissibleErrorAlert /><InvitationSentAlert /><TrialEndingAlert /></>],
  [
    'modal triggers',
    <ToastProvider><DeleteProjectButton projectName="Apollo" onDelete={done} /><PublishButton title="Notes" onPublish={done} /></ToastProvider>,
  ],
  ['toast buttons', <Providers><SaveSettingsButton save={done} /><ExportButton exportData={done} /></Providers>],
  ['invite form', <InviteUserForm onInvite={() => {}} />],
  ['register form', <RegisterForm onRegister={() => {}} />],
  ['app layout', <AppLayout pathname="/users" onSignOut={() => {}}><p>Users</p></AppLayout>],
  ['site layout', <SiteLayout><p>Docs</p></SiteLayout>],
  ['side panel launcher', <SidePanelProviders><HelpPanel onOpenFullPage={() => {}} /></SidePanelProviders>],
];

describe('docs/examples', () => {
  it.each(examples)('%s render without axe violations', async (_, element) => {
    const { container } = render(element);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('invite form keeps the role placeholder selected until the user picks one', () => {
    render(<InviteUserForm onInvite={() => {}} />);
    expect(screen.getByRole('combobox', { name: /role/i })).toHaveValue('');
  });

  it('orders table shows the rows the server returns, in that order', async () => {
    const fetchOrders = vi.fn(async () => [
      { id: 'B-2', customer: 'Zoe', total: 10, status: 'pending' as const, date: '2026-01-02' },
      { id: 'A-1', customer: 'Adam', total: 20, status: 'completed' as const, date: '2026-01-01' },
    ]);
    render(<OrdersTable fetchOrders={fetchOrders} />);
    await waitFor(() => expect(screen.getByRole('table')).toBeInTheDocument());
    const cells = screen.getAllByRole('row').slice(1).map((row) => row.firstChild?.textContent);
    expect(cells).toEqual(['B-2', 'A-1']);

    const sortButton = screen.getByRole('button', { name: /customer/i });
    await userEvent.click(sortButton);
    expect(fetchOrders).toHaveBeenLastCalledWith({ sortKey: 'customer', sortDirection: 'asc' });
    // The table stays mounted while the re-sort loads: focus stays on the button and the sort is announced.
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(sortButton).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('Table sorted by Customer, ascending.');
  });

  it('app layout marks the current route', () => {
    render(<AppLayout pathname="/users" onSignOut={() => {}}><p>Users</p></AppLayout>);
    const nav = screen.getByRole('navigation', { name: 'Main navigation' });
    expect(within(nav).getByRole('link', { name: 'Users' })).toHaveAttribute('aria-current', 'page');
  });

  it('side panel opens beside the page, focuses the question and gives the focus back on Escape', async () => {
    render(<SidePanelProviders><HelpPanel onOpenFullPage={() => {}} /></SidePanelProviders>);
    const launcher = screen.getByRole('button', { name: 'Help' });
    await userEvent.click(launcher);
    const panel = screen.getByRole('dialog', { name: 'Help' });
    expect(panel).not.toHaveAttribute('aria-modal');
    expect(screen.getByRole('textbox', { name: 'Your question' })).toHaveFocus();
    expect(await axe(document.body)).toHaveNoViolations();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(launcher).toHaveFocus();
  });
});
