import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DollarSign } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { formatMoney } from '@/lib/utils';
import type { SalaryStats } from '@/types';
import { AXIS, GRID, TOOLTIP } from './chartTheme';

export function SalaryInsightsChart({ stats }: { stats: SalaryStats | null }) {
  if (!stats) {
    return <EmptyState icon={DollarSign} title="No salary data" description="Add salary ranges to your applications to see insights here." compact />;
  }
  const data = stats.ranges.map((r) => ({ name: r.name, base: r.min, range: Math.max(0, r.max - r.min), min: r.min, max: r.max }));
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Minimum', value: stats.min },
          { label: 'Average', value: stats.average },
          { label: 'Maximum', value: stats.max },
        ].map((s) => (
          <div key={s.label} className="rounded-lg bg-muted/50 p-3">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="mt-0.5 truncate text-lg font-bold tabular-nums">{formatMoney(s.value, stats.currency)}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Yearly equivalents in {stats.currency} across {stats.count} application{stats.count === 1 ? '' : 's'} (monthly ×12, hourly ×2080).
      </p>
      <div style={{ height: Math.max(200, data.length * 34) }} role="img" aria-label="Salary ranges by company">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
            <CartesianGrid {...GRID} horizontal={false} vertical />
            <XAxis type="number" {...AXIS} tickFormatter={(v: number) => formatMoney(v, stats.currency)} />
            <YAxis type="category" dataKey="name" {...AXIS} width={96} tick={{ fontSize: 11 }} />
            <Tooltip
              {...TOOLTIP}
              formatter={(_v, name, item) => {
                const p = item.payload as { min: number; max: number };
                return name === 'range' ? [`${formatMoney(p.min, stats.currency)} – ${formatMoney(p.max, stats.currency)}`, 'Range'] : [null, null];
              }}
            />
            <Bar dataKey="base" stackId="s" fill="transparent" />
            <Bar dataKey="range" stackId="s" fill="#8B5CF6" radius={[4, 4, 4, 4]} minPointSize={4} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
