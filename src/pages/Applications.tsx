import { useMemo } from 'react';
import { Briefcase, CalendarDays, KanbanSquare, Plus, Table2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/common/ErrorState';
import { EmptyState } from '@/components/common/EmptyState';
import { KanbanBoard } from '@/components/applications/KanbanBoard';
import { TableView } from '@/components/applications/TableView';
import { CalendarView } from '@/components/applications/CalendarView';
import { ApplicationFilters } from '@/components/applications/ApplicationFilters';
import { ApplicationSearch } from '@/components/applications/ApplicationSearch';
import { ExportMenu } from '@/components/applications/ExportMenu';
import { useApplications } from '@/hooks/useApplications';
import { useProfile } from '@/hooks/useProfile';
import { useFiltersStore } from '@/store/filtersStore';
import { useUIStore } from '@/store/uiStore';
import { useApplicationFormStore } from '@/store/applicationFormStore';
import { activeFilterCount, applyFilters, sortApplications } from '@/lib/filters';
import { useT } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { DefaultView } from '@/types';

const VIEWS: { value: DefaultView; icon: typeof KanbanSquare; key: 'view.kanban' | 'view.table' | 'view.calendar' }[] = [
  { value: 'kanban', icon: KanbanSquare, key: 'view.kanban' },
  { value: 'table', icon: Table2, key: 'view.table' },
  { value: 'calendar', icon: CalendarDays, key: 'view.calendar' },
];

export default function Applications() {
  const t = useT();
  const { data, isLoading, error, refetch } = useApplications();
  const { data: profile } = useProfile();
  const filters = useFiltersStore((s) => s.filters);
  const sort = useFiltersStore((s) => s.sort);
  const resetFilters = useFiltersStore((s) => s.resetFilters);
  const sessionView = useUIStore((s) => s.applicationsView);
  const setView = useUIStore((s) => s.setApplicationsView);
  const openCreate = useApplicationFormStore((s) => s.openCreate);

  // Session choice wins; otherwise the user's saved default view from Settings.
  const view: DefaultView = sessionView ?? profile?.default_view ?? 'kanban';

  const visible = useMemo(() => sortApplications(applyFilters(data ?? [], filters), sort), [data, filters, sort]);
  const total = (data ?? []).filter((a) => filters.showArchived || !a.is_archived).length;

  return (
    <div className="page-container-wide">
      <PageHeader icon="💼" title={t('applications.title')} description={t('applications.subtitle')} className="mb-6" />

      <div className="mb-4 flex flex-col gap-2 border-b lg:flex-row lg:items-end lg:justify-between">
        <div className="-mb-px flex items-stretch gap-1" role="tablist" aria-label="View">
          {VIEWS.map(({ value, icon: Icon, key }) => (
            <button
              key={value}
              role="tab"
              aria-selected={view === value}
              onClick={() => setView(value)}
              className={cn(
                'inline-flex h-9 items-center gap-1.5 border-b-2 px-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                view === value ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
              )}
            >
              <Icon className="h-4 w-4" aria-hidden /> {t(key)}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-1.5 pb-2 sm:flex-row sm:flex-wrap sm:items-center">
          <ApplicationSearch />
          <div className="flex flex-wrap items-center gap-1">
            <ApplicationFilters />
            <ExportMenu
              size="sm"
              variant="ghost"
              applications={visible}
              scope={activeFilterCount(filters) || filters.search ? `${visible.length} filtered` : `All ${visible.length}`}
            />
            <Button size="sm" onClick={() => openCreate()} className="ml-1">
              <Plus /> {t('nav.new')}
            </Button>
          </div>
        </div>
      </div>

      {error ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : isLoading ? (
        view === 'kanban' ? (
          <div className="flex gap-3 overflow-hidden">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-96 w-[280px] shrink-0 rounded-lg" />)}</div>
        ) : (
          <Skeleton className="h-[480px] rounded-lg" />
        )
      ) : total === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No applications yet"
          description="Add companies you're interested in or jobs you've applied to."
          action={<Button onClick={() => openCreate()}><Plus /> Add application</Button>}
        />
      ) : (
        <>
          {visible.length === 0 && view !== 'kanban' ? (
            <EmptyState title="No matching applications" description="Try adjusting your search or filters." action={<Button variant="outline" onClick={resetFilters}>Clear filters</Button>} />
          ) : (
            <>
              <p className="mb-3 text-xs text-muted-foreground" aria-live="polite">
                Showing {visible.length} of {total} application{total === 1 ? '' : 's'}
              </p>
              {view === 'kanban' && <KanbanBoard applications={visible} />}
              {view === 'table' && <TableView applications={visible} />}
              {view === 'calendar' && <CalendarView applications={visible} />}
            </>
          )}
        </>
      )}
    </div>
  );
}
