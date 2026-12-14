import type { LucideIcon } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  hint?: string;
  loading?: boolean;
}

export function MetricCard({ label, value, icon: Icon, color, hint, loading }: MetricCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-xl border bg-card p-4 shadow-sm sm:p-5 transition-shadow hover:shadow-md">
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-10 transition-transform group-hover:scale-110" style={{ backgroundColor: color }} aria-hidden />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground sm:text-sm">{label}</p>
          {loading ? <Skeleton className="mt-2 h-8 w-16" /> : <p className="mt-1 text-2xl font-bold sm:text-3xl tabular-nums tracking-tight">{value}</p>}
          {hint && <p className="mt-1 truncate text-xs text-muted-foreground">{hint}</p>}
        </div>
        <span className={cn('hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg xs:flex')} style={{ backgroundColor: `${color}1F`, color }}>
          <Icon className="h-5 w-5" aria-hidden />
        </span>
      </div>
    </div>
  );
}
