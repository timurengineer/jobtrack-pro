import type { CSSProperties } from 'react';
import { PRIORITY_META, STATUS_META } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { ApplicationPriority, ApplicationStatus } from '@/types';

/** Notion-style colored tag. The tint and text color derive from one hex value in globals.css (.tag). */
export function Tag({ color, dot, className, children }: { color: string; dot?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn('tag', className)} style={{ '--tag': color } as CSSProperties}>
      {dot && <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden />}
      {children}
    </span>
  );
}

export function StatusBadge({ status, className }: { status: ApplicationStatus; className?: string }) {
  const meta = STATUS_META[status];
  return (
    <Tag color={meta.color} dot className={className}>
      {meta.label}
    </Tag>
  );
}

export function PriorityBadge({ priority, className }: { priority: ApplicationPriority; className?: string }) {
  const meta = PRIORITY_META[priority];
  return (
    <Tag color={meta.color} className={className}>
      {meta.label}
    </Tag>
  );
}
