# Charts

The charts are SVG components with no dependencies. Each renders its own legend and empty state, takes its colours
from `--ds-chart-1` … `--ds-chart-6` in order, and scales to the width of its container.

Examples: [`examples/charts/`](../examples/charts/) (`bar-chart.tsx`, `line-chart.tsx`, `donut-chart.tsx`,
`radar-chart.tsx`, and `dashboard.tsx` with several charts in a `Grid`).

## Pick the chart

| Chart | For |
|---|---|
| `BarChart` | Comparing categories, one or more series |
| `LineChart` | Trends over time, one or more series, optional area fill |
| `DonutChart` | Part-to-whole, a handful of segments |
| `RadarChart` | Several dimensions compared across a few entities |
| `ScatterPlot` | Correlation between two numeric variables |

## Props

Every chart takes `title: string` (required; the SVG's accessible name) and `className`. They take no `style`: size
them through `className` or their container.

```ts
// BarChart and LineChart
series: {
  id: string;
  label: string;
  data: { label: string; value: number }[];
  color?: string;       // any CSS colour, e.g. 'var(--brand-blue)'; defaults to --ds-chart-N
  showArea?: boolean;   // LineChart only, per series
}[]
showArea?: boolean      // LineChart only: for series that don't set it

// DonutChart
segments: { label: string; value: number; color?: string }[]
centerLabel?: string    // large text in the hole, e.g. the total
centerSubLabel?: string // small text under it

// RadarChart
axes: string[]
series: { id: string; label: string; values: number[]; color?: string }[]   // one value per axis
maxValue?: number       // defaults to the largest value

// ScatterPlot
series: { id: string; label: string; data: { x: number; y: number; label?: string }[]; color?: string }[]
xLabel?: string
yLabel?: string
```

## Gotchas

- `BarChart` and `LineChart` take the x-axis labels from `series[0].data`, and read every series by position. Give
  all series the same labels in the same order; fill a missing point with `{ label, value: 0 }`.
- `RadarChart` draws `values[i]` on `axes[i]`. A length mismatch draws a wrong polygon without an error.
- Empty state (`"<title> — no data"`): `BarChart`, `LineChart` and `ScatterPlot` when there are no series or every
  series has no data; `DonutChart` when there are no segments or they add up to 0; `RadarChart` when `axes` or
  `series` is empty. All-zero bars or lines still render.
- The empty-state text and the legend's `aria-label` (`'Chart legend'`; `'<title> legend'` on `DonutChart`) are
  English, with no prop to change them.
- `DonutChart`'s drawing is at most 200px wide; its `ref` points at the `<svg>`, while `className` goes on the
  wrapping `<div>` like the other charts.
