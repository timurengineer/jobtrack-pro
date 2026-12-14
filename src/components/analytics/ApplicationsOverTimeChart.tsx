import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { TimeSeriesPoint } from '@/types';
import { AXIS, ChartEmpty, GRID, TOOLTIP } from './chartTheme';

export function ApplicationsOverTimeChart({ data, height = 280 }: { data: TimeSeriesPoint[]; height?: number }) {
  const total = data.reduce((s, p) => s + p.count, 0);
  if (!data.length || total === 0) return <ChartEmpty height={height} text="No applications in this period" />;
  return (
    <div role="img" aria-label={`Applications over time: ${total} total`} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="appsFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid {...GRID} />
          <XAxis dataKey="label" {...AXIS} interval="preserveStartEnd" minTickGap={24} />
          <YAxis allowDecimals={false} {...AXIS} />
          <Tooltip {...TOOLTIP} formatter={(v: number) => [v, 'Applications']} />
          <Area type="monotone" dataKey="count" stroke="#3B82F6" strokeWidth={2} fill="url(#appsFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WeeklyBarChart({ data, height = 200 }: { data: TimeSeriesPoint[]; height?: number }) {
  const total = data.reduce((s, p) => s + p.count, 0);
  if (total === 0) return <ChartEmpty height={height} text="No applications this week" />;
  return (
    <div role="img" aria-label={`Applications this week: ${total}`} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
          <CartesianGrid {...GRID} />
          <XAxis dataKey="label" {...AXIS} />
          <YAxis allowDecimals={false} {...AXIS} />
          <Tooltip {...TOOLTIP} formatter={(v: number) => [v, 'Applications']} />
          <Bar dataKey="count" fill="#3B82F6" radius={[6, 6, 0, 0]} maxBarSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
