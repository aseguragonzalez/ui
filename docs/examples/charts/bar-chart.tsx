import { BarChart, type BarChartSeries } from '@aseguragonzalez/ui';

// Single series
const SINGLE_SERIES: BarChartSeries[] = [
  {
    id: 'signups',
    label: 'New sign-ups',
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

export function SignupsChart() {
  return (
    <BarChart
      title="New sign-ups per month, 2024"
      series={SINGLE_SERIES}
    />
  );
}

// Multi-series (grouped bars)
const MULTI_SERIES: BarChartSeries[] = [
  {
    id: 'web',
    label: 'Web',
    data: [
      { label: 'Q1', value: 1200 },
      { label: 'Q2', value: 1540 },
      { label: 'Q3', value: 1380 },
      { label: 'Q4', value: 1750 },
    ],
  },
  {
    id: 'mobile',
    label: 'Mobile',
    data: [
      { label: 'Q1', value: 800 },
      { label: 'Q2', value: 960 },
      { label: 'Q3', value: 1100 },
      { label: 'Q4', value: 1300 },
    ],
  },
];

export function SessionsByChannelChart() {
  return (
    <BarChart
      title="Sessions by channel and quarter, 2024"
      series={MULTI_SERIES}
    />
  );
}
