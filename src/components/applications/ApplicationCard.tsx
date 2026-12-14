import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, DollarSign, MapPin } from 'lucide-react';
import { CompanyLogo } from '@/components/common/CompanyLogo';
import { PriorityBadge, StatusBadge } from '@/components/common/Badges';
import { ROUTES } from '@/lib/constants';
import { cn, formatDate, formatSalaryRange } from '@/lib/utils';
import type { Application } from '@/types';
import { ApplicationActions } from './ApplicationActions';

interface ApplicationCardProps {
  application: Application;
  overlay?: boolean;
  showStatus?: boolean;
}

export const ApplicationCardContent = memo(function ApplicationCardContent({ application: a, overlay, showStatus }: ApplicationCardProps) {
  const salary = formatSalaryRange(a.salary_min, a.salary_max, a.salary_currency, a.salary_period);
  return (
    <div
      className={cn(
        'group relative cursor-pointer rounded-md bg-card p-2.5 shadow-card transition-colors hover:bg-muted dark:bg-[#252525] dark:hover:bg-[#2c2c2c]',
        overlay && 'rotate-1 shadow-popover',
      )}
    >
      <div className="flex items-start gap-3">
        <CompanyLogo name={a.company_name} logoUrl={a.company_logo_url} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{a.company_name}</p>
          <p className="truncate text-xs text-muted-foreground">{a.position}</p>
        </div>
        {!overlay && (
          <div className="-mr-1 -mt-1">
            <ApplicationActions application={a} />
          </div>
        )}
      </div>
      <dl className="mt-2 space-y-0.5 text-xs text-muted-foreground">
        {salary !== '—' && (
          <div className="flex items-center gap-1.5">
            <dt className="sr-only">Salary</dt>
            <DollarSign className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <dd className="truncate">{salary}</dd>
          </div>
        )}
        {a.location && (
          <div className="flex items-center gap-1.5">
            <dt className="sr-only">Location</dt>
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <dd className="truncate">{a.location}</dd>
          </div>
        )}
        {a.applied_date && (
          <div className="flex items-center gap-1.5">
            <dt className="sr-only">Applied</dt>
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <dd>Applied {formatDate(a.applied_date)}</dd>
          </div>
        )}
      </dl>
      <div className="mt-2 flex flex-wrap items-center gap-1">
        <PriorityBadge priority={a.priority} />
        {showStatus && <StatusBadge status={a.status} />}
      </div>
    </div>
  );
});

/** Draggable Kanban card. Click opens the detail page; keyboard: Space to pick up, arrows to move. */
export function ApplicationCard({ application }: { application: Application }) {
  const navigate = useNavigate();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: application.id,
    data: { type: 'application', application },
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn('touch-manipulation outline-none focus-visible:rounded-lg focus-visible:ring-2 focus-visible:ring-ring', isDragging && 'opacity-40')}
      {...attributes}
      {...listeners}
      aria-roledescription="Draggable application card"
      aria-label={`${application.company_name}, ${application.position}`}
      onClick={() => navigate(ROUTES.application(application.id))}
      onKeyDown={(e) => {
        listeners?.onKeyDown?.(e);
        if (e.key === 'Enter' && !e.defaultPrevented) navigate(ROUTES.application(application.id));
      }}
    >
      <ApplicationCardContent application={application} />
    </div>
  );
}
