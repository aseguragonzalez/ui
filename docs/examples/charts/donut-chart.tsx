import { DonutChart, type DonutSegment } from '@aseguragonzalez/ui';

const SEGMENTS: DonutSegment[] = [
  { label: 'Organic', value: 4820 },
  { label: 'Direct', value: 2310 },
  { label: 'Referral', value: 1540 },
  { label: 'Email', value: 980 },
  { label: 'Social', value: 750 },
];

const total = SEGMENTS.reduce((s, d) => s + d.value, 0);

export function TrafficSourcesChart() {
  return (
    <DonutChart
      title="Traffic sources, last 30 days"
      segments={SEGMENTS}
      centerLabel={total.toLocaleString('en-US')}
      centerSubLabel="visits"
    />
  );
}

// Minimal donut without center labels
export function PlanDistributionChart() {
  return (
    <DonutChart
      title="Active plans"
      segments={[
        { label: 'Free', value: 1200 },
        { label: 'Pro', value: 340 },
        { label: 'Enterprise', value: 60 },
      ]}
    />
  );
}
