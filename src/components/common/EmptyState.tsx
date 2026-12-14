import type { LucideIcon } from 'lucide-react';
import { Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  compact?: boolean;
}

export function EmptyState({ icon: Icon = Inbox, title, description, action, className, compact }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center text-center', compact ? 'gap-2 py-6' : 'gap-3 py-12', className)}>
      <div className="relative">
        <div className="absolute inset-0 -z-10 scale-150 rounded-full bg-gradient-to-br from-primary/20 to-brand-violet/20 blur-xl" />
        <div className={cn('flex items-center justify-center rounded-2xl bg-muted text-muted-foreground', compact ? 'h-10 w-10' : 'h-14 w-14')}>
          <Icon className={compact ? 'h-5 w-5' : 'h-7 w-7'} aria-hidden />
        </div>
      </div>
      <div className="space-y-1">
        <p className={cn('font-semibold', compact ? 'text-sm' : 'text-base')}>{title}</p>
        {description && <p className="mx-auto max-w-sm text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}
