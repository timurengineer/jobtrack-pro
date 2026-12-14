import { PRIORITY_META, STATUS_META } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { ApplicationPriority, ApplicationStatus } from '@/types';

export function StatusBadge({ status, className }: { status: ApplicationStatus; className?: string }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium', className)}
      style={{ backgroundColor: `${meta.color}1F`, color: meta.color }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.color }} aria-hidden />
      <span className="brightness-[0.85] dark:brightness-125">{meta.label}</span>
    </span>
  );
}

export function PriorityBadge({ priority, className }: { priority: ApplicationPriority; className?: string }) {
  const meta = PRIORITY_META[priority];
  return (
    <span className={cn('inline-flex items-center whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium', meta.className, className)}>
      {meta.label}
    </span>
  );
}
