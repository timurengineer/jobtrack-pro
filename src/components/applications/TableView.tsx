import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { CompanyLogo } from '@/components/common/CompanyLogo';
import { PriorityBadge, StatusBadge } from '@/components/common/Badges';
import { useFiltersStore } from '@/store/filtersStore';
import { JOB_TYPE_LABELS, LOCATION_TYPE_LABELS, PAGE_SIZE, ROUTES } from '@/lib/constants';
import { cn, formatDate, formatSalaryRange, timeAgo } from '@/lib/utils';
import type { Application, SortField } from '@/types';
import { ApplicationActions } from './ApplicationActions';
import { BulkActions } from './BulkActions';

interface TableViewProps {
  applications: Application[]; // already filtered + sorted
}

const COLUMNS: { key: SortField | null; label: string; className?: string }[] = [
  { key: 'company_name', label: 'Company' },
  { key: null, label: 'Position' },
  { key: 'status', label: 'Status' },
  { key: 'priority', label: 'Priority' },
  { key: 'salary_min', label: 'Salary range' },
  { key: null, label: 'Location' },
  { key: null, label: 'Job type' },
  { key: 'applied_date', label: 'Applied' },
  { key: 'updated_at', label: 'Last updated' },
];

export function TableView({ applications }: TableViewProps) {
  const navigate = useNavigate();
  const { sort, toggleSort, page, setPage, selectedIds, toggleSelected, setSelected, clearSelected } = useFiltersStore();

  const pageCount = Math.max(1, Math.ceil(applications.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const rows = useMemo(() => applications.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE), [applications, current]);

  // Drop selections that are no longer visible (e.g. after filtering or deleting)
  useEffect(() => {
    const visible = new Set(applications.map((a) => a.id));
    if (selectedIds.some((id) => !visible.has(id))) setSelected(selectedIds.filter((id) => visible.has(id)));
  }, [applications, selectedIds, setSelected]);

  const selected = applications.filter((a) => selectedIds.includes(a.id));
  const pageIds = rows.map((r) => r.id);
  const allOnPage = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
  const someOnPage = pageIds.some((id) => selectedIds.includes(id));

  const togglePage = () => {
    if (allOnPage) setSelected(selectedIds.filter((id) => !pageIds.includes(id)));
    else setSelected([...new Set([...selectedIds, ...pageIds])]);
  };

  const SortIcon = ({ field }: { field: SortField }) =>
    sort.field !== field ? <ArrowUpDown className="h-3 w-3 opacity-40" /> : sort.direction === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />;

  return (
    <div className="space-y-3">
      <BulkActions selected={selected} onClear={clearSelected} />

      {/* Desktop / tablet table */}
      <div className="hidden overflow-hidden rounded-xl border bg-card shadow-sm md:block">
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-10">
                <Checkbox
                  checked={allOnPage ? true : someOnPage ? 'indeterminate' : false}
                  onCheckedChange={togglePage}
                  aria-label="Select all on this page"
                />
              </TableHead>
              {COLUMNS.map((c) => (
                <TableHead
                  key={c.label}
                  className={cn(c.label === 'Job type' && 'hidden xl:table-cell', c.label === 'Location' && 'hidden lg:table-cell', c.label === 'Last updated' && 'hidden 2xl:table-cell')}
                  aria-sort={c.key && sort.field === c.key ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined}
                >
                  {c.key ? (
                    <button type="button" onClick={() => toggleSort(c.key!)} className="inline-flex items-center gap-1 uppercase hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      {c.label} <SortIcon field={c.key} />
                    </button>
                  ) : (
                    c.label
                  )}
                </TableHead>
              ))}
              <TableHead className="w-12"><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((a) => {
              const isSelected = selectedIds.includes(a.id);
              return (
                <TableRow key={a.id} data-state={isSelected ? 'selected' : undefined} className="cursor-pointer" onClick={() => navigate(ROUTES.application(a.id))}>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Checkbox checked={isSelected} onCheckedChange={() => toggleSelected(a.id)} aria-label={`Select ${a.company_name}`} />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <CompanyLogo name={a.company_name} logoUrl={a.company_logo_url} size="sm" />
                      <span className="max-w-[160px] truncate font-medium">{a.company_name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="max-w-[220px] truncate">{a.position}</TableCell>
                  <TableCell><StatusBadge status={a.status} /></TableCell>
                  <TableCell><PriorityBadge priority={a.priority} /></TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{formatSalaryRange(a.salary_min, a.salary_max, a.salary_currency, a.salary_period)}</TableCell>
                  <TableCell className="hidden max-w-[180px] truncate text-muted-foreground lg:table-cell">
                    {[a.location, a.location_type ? LOCATION_TYPE_LABELS[a.location_type] : null].filter(Boolean).join(' · ') || '—'}
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground xl:table-cell">{a.job_type ? JOB_TYPE_LABELS[a.job_type] : '—'}</TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{formatDate(a.applied_date)}</TableCell>
                  <TableCell className="hidden whitespace-nowrap text-muted-foreground 2xl:table-cell">{timeAgo(a.updated_at)}</TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <ApplicationActions application={a} />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Mobile card list */}
      <ul className="space-y-2 md:hidden" aria-label="Applications">
        {rows.map((a) => {
          const isSelected = selectedIds.includes(a.id);
          return (
            <li key={a.id} className={cn('rounded-lg border bg-card p-3 shadow-sm', isSelected && 'ring-2 ring-primary')}>
              <div className="flex items-start gap-3">
                <Checkbox className="mt-1" checked={isSelected} onCheckedChange={() => toggleSelected(a.id)} aria-label={`Select ${a.company_name}`} />
                <button type="button" className="flex min-w-0 flex-1 items-start gap-3 text-left" onClick={() => navigate(ROUTES.application(a.id))}>
                  <CompanyLogo name={a.company_name} logoUrl={a.company_logo_url} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{a.company_name}</span>
                    <span className="block truncate text-xs text-muted-foreground">{a.position}</span>
                    <span className="mt-2 flex flex-wrap gap-1.5">
                      <StatusBadge status={a.status} />
                      <PriorityBadge priority={a.priority} />
                    </span>
                    <span className="mt-2 block text-xs text-muted-foreground">
                      {formatSalaryRange(a.salary_min, a.salary_max, a.salary_currency, a.salary_period)} · {a.location ?? 'No location'} · Applied {formatDate(a.applied_date)}
                    </span>
                  </span>
                </button>
                <ApplicationActions application={a} />
              </div>
            </li>
          );
        })}
      </ul>

      {/* Pagination */}
      <nav className="flex flex-col items-center justify-between gap-2 text-sm text-muted-foreground sm:flex-row" aria-label="Pagination">
        <span>
          Showing {applications.length ? (current - 1) * PAGE_SIZE + 1 : 0}–{Math.min(current * PAGE_SIZE, applications.length)} of {applications.length}
        </span>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="sm" onClick={() => setPage(current - 1)} disabled={current <= 1} aria-label="Previous page">
            <ChevronLeft /> Prev
          </Button>
          <span className="px-2" aria-current="page">
            Page {current} / {pageCount}
          </span>
          <Button variant="outline" size="sm" onClick={() => setPage(current + 1)} disabled={current >= pageCount} aria-label="Next page">
            Next <ChevronRight />
          </Button>
        </div>
      </nav>
    </div>
  );
}
