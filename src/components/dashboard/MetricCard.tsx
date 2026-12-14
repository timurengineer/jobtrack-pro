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
    <div className="rounded-lg border bg-card p-4 transition-colors hover:bg-muted/50">
      <p className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
        <Icon className="h-3.5 w-3.5 shrink-0" style={{ color }} aria-hidden />
        <span className="truncate">{label}</span>
      </p>
      {loading ? <Skeleton className="mt-2 h-8 w-16" /> : <p className={cn('mt-1.5 text-[1.75rem] font-semibold leading-tight tabular-nums tracking-tight')}>{value}</p>}
      {hint && <p className="mt-0.5 truncate text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
