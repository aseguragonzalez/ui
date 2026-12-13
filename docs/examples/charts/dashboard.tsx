import { BarChart, Card, DonutChart, Grid, Heading, LineChart, Stack } from '@aseguragonzalez/ui';
import type { BarChartSeries, DonutSegment, LineChartSeries } from '@aseguragonzalez/ui';

const signups: BarChartSeries[] = [
  {
    id: 'signups',
    label: 'Sign-ups',
    data: [
      { label: 'Jan', value: 320 },
      { label: 'Feb', value: 480 },
      { label: 'Mar', value: 410 },
      { label: 'Apr', value: 560 },
      { label: 'May', value: 720 },
      { label: 'Jun', value: 690 },
    ],
  },
];

const activeUsers: LineChartSeries[] = [
  {
    id: 'mau',
    label: 'Active users',
    showArea: true,
    data: [
      { label: 'Jan', value: 2100 },
      { label: 'Feb', value: 2400 },
      { label: 'Mar', value: 2200 },
      { label: 'Apr', value: 2800 },
      { label: 'May', value: 3100 },
      { label: 'Jun', value: 3500 },
    ],
  },
];

const channels: DonutSegment[] = [
  { label: 'Organic', value: 4820 },
  { label: 'Direct', value: 2310 },
  { label: 'Referral', value: 1540 },
  { label: 'Email', value: 980 },
];

// Charts scale to the width of their container; the Grid decides the columns per breakpoint.
export function MetricsDashboard() {
  return (
    <Stack gap={6}>
      <Heading level={1}>Overview</Heading>
      <Grid cols={{ mobile: 1, tablet: 2, desktop: 3 }} gap={6}>
        <Card>
          <BarChart title="New sign-ups per month" series={signups} />
        </Card>
        <Card>
          <LineChart title="Monthly active users" series={activeUsers} />
        </Card>
        <Card>
          <DonutChart title="Acquisition channels" segments={channels} centerLabel="9,650" centerSubLabel="visits" />
        </Card>
      </Grid>
    </Stack>
  );
}
