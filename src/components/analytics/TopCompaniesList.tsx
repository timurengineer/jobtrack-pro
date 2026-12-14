import { CompanyLogo } from '@/components/common/CompanyLogo';
import { StatusBadge } from '@/components/common/Badges';
import type { CompanyCount } from '@/types';
import { ChartEmpty } from './chartTheme';

export function TopCompaniesList({ companies }: { companies: CompanyCount[] }) {
  if (!companies.length) return <ChartEmpty height={200} text="No companies yet" />;
  const max = Math.max(...companies.map((c) => c.count));
  return (
    <ol className="space-y-3">
      {companies.map((c, i) => (
        <li key={c.company} className="flex items-center gap-3">
          <span className="w-5 text-right text-xs font-medium text-muted-foreground">{i + 1}</span>
          <CompanyLogo name={c.company} size="sm" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-medium">{c.company}</span>
              <span className="text-sm tabular-nums text-muted-foreground">{c.count}</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary" style={{ width: `${(c.count / max) * 100}%` }} />
            </div>
          </div>
          <StatusBadge status={c.latestStatus} className="hidden sm:inline-flex" />
        </li>
      ))}
    </ol>
  );
}
