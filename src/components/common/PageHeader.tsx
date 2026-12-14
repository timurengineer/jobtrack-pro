import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  /** Notion-style page icon (an emoji or a node) shown above the title. */
  icon?: React.ReactNode;
  className?: string;
}

export function PageHeader({ title, description, actions, icon, className }: PageHeaderProps) {
  return (
    <div className={cn('mb-8', className)}>
      {icon && (
        <div className="mb-3 text-[2.75rem] leading-none" aria-hidden>
          {icon}
        </div>
      )}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-3xl font-bold tracking-tight sm:text-[2.25rem] sm:leading-[1.15]">{title}</h1>
          {description && <p className="mt-2 text-[15px] text-muted-foreground">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}
