import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { ResponseTimeBucket } from '@/types';
import { AXIS, ChartEmpty, GRID, TOOLTIP } from './chartTheme';

export function AverageResponseTimeChart({ buckets, overall }: { buckets: ResponseTimeBucket[]; overall: number | null }) {
  const withData = buckets.filter((b) => b.samples > 0);
  if (!withData.length) return <ChartEmpty text="No responses recorded yet" />;
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Overall average: <span className="font-semibold text-foreground">{overall} days</span> from applying to first response
      </p>
      <div style={{ height: 240 }} role="img" aria-label={`Average response time by status: ${withData.map((b) => `${b.label} ${b.averageDays} days`).join(', ')}`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={buckets} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid {...GRID} />
            <XAxis dataKey="label" {...AXIS} interval={0} tick={{ fontSize: 11 }} />
            <YAxis {...AXIS} unit="d" />
            <Tooltip {...TOOLTIP} formatter={(v: number, _n, item) => [`${v} days (${(item.payload as ResponseTimeBucket).samples} samples)`, 'Average']} />
            <Bar dataKey="averageDays" radius={[6, 6, 0, 0]} maxBarSize={48}>
              {buckets.map((b) => <Cell key={b.status} fill={b.color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
