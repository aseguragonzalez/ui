import { LineChart, type LineChartSeries } from '@aseguragonzalez/ui';

const SERIES: LineChartSeries[] = [
  {
    id: 'revenue',
    label: 'Revenue',
    showArea: true,
    data: [
      { label: 'Jan', value: 4200 },
      { label: 'Feb', value: 5100 },
      { label: 'Mar', value: 4800 },
      { label: 'Apr', value: 6300 },
      { label: 'May', value: 7200 },
      { label: 'Jun', value: 8100 },
    ],
  },
  {
    id: 'costs',
    label: 'Costs',
    data: [
      { label: 'Jan', value: 3100 },
      { label: 'Feb', value: 3400 },
      { label: 'Mar', value: 3200 },
      { label: 'Apr', value: 3800 },
      { label: 'May', value: 4100 },
      { label: 'Jun', value: 4500 },
    ],
  },
];

export function RevenueChart() {
  return (
    <LineChart
      title="Monthly revenue and costs, 2024"
      series={SERIES}
    />
  );
}
