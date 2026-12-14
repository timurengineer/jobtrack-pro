import { ArrowDownUp, Filter, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  JOB_TYPE_LABELS,
  LOCATION_TYPES,
  LOCATION_TYPE_LABELS,
  PRIORITIES,
  PRIORITY_META,
  STATUS_META,
} from '@/lib/constants';
import { activeFilterCount } from '@/lib/filters';
import { useFiltersStore } from '@/store/filtersStore';
import { cn } from '@/lib/utils';
import type { SortField } from '@/types';

const SORT_OPTIONS: { value: SortField; label: string }[] = [
  { value: 'updated_at', label: 'Last updated' },
  { value: 'created_at', label: 'Date created' },
  { value: 'applied_date', label: 'Applied date' },
  { value: 'company_name', label: 'Company name' },
  { value: 'status', label: 'Status' },
  { value: 'priority', label: 'Priority' },
  { value: 'salary_min', label: 'Salary min' },
  { value: 'salary_max', label: 'Salary max' },
];

function Chip({ active, onClick, children, color }: { active: boolean; onClick: () => void; children: React.ReactNode; color?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        active ? 'border-foreground/30 bg-accent text-foreground' : 'border-border text-muted-foreground hover:bg-accent',
      )}
    >
      {color && <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} aria-hidden />}
      {children}
    </button>
  );
}

export function ApplicationFilters() {
  const { filters, sort, setFilter, toggleArrayFilter, resetFilters, setSort } = useFiltersStore();
  const count = activeFilterCount(filters);

  return (
    <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="sm" className={cn(count > 0 && 'text-primary hover:text-primary')} aria-label={`Filters${count ? `, ${count} active` : ''}`}>
            <Filter /> Filters
            {count > 0 && <span className="rounded bg-primary/10 px-1 text-[11px] font-semibold">{count}</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-[min(92vw,380px)] space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">Filters</p>
            <Button variant="ghost" size="sm" onClick={resetFilters} disabled={count === 0}>
              <RotateCcw /> Reset
            </Button>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-xs font-medium text-muted-foreground">Status</legend>
            <div className="flex flex-wrap gap-1.5">
              {APPLICATION_STATUSES.map((s) => (
                <Chip key={s} active={filters.statuses.includes(s)} onClick={() => toggleArrayFilter('statuses', s)} color={STATUS_META[s].color}>
                  {STATUS_META[s].label}
                </Chip>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="text-xs font-medium text-muted-foreground">Priority</legend>
            <div className="flex flex-wrap gap-1.5">
              {PRIORITIES.map((p) => (
                <Chip key={p} active={filters.priorities.includes(p)} onClick={() => toggleArrayFilter('priorities', p)} color={PRIORITY_META[p].color}>
                  {PRIORITY_META[p].label}
                </Chip>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="text-xs font-medium text-muted-foreground">Job type</legend>
            <div className="flex flex-wrap gap-1.5">
              {JOB_TYPES.map((j) => (
                <Chip key={j} active={filters.jobTypes.includes(j)} onClick={() => toggleArrayFilter('jobTypes', j)}>
                  {JOB_TYPE_LABELS[j]}
                </Chip>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="text-xs font-medium text-muted-foreground">Location</legend>
            <div className="flex flex-wrap gap-1.5">
              {LOCATION_TYPES.map((l) => (
                <Chip key={l} active={filters.locationTypes.includes(l)} onClick={() => toggleArrayFilter('locationTypes', l)}>
                  {LOCATION_TYPE_LABELS[l]}
                </Chip>
              ))}
            </div>
            <Input
              aria-label="Location contains"
              placeholder="City or country…"
              value={filters.location}
              onChange={(e) => setFilter('location', e.target.value)}
              className="h-9"
            />
          </fieldset>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="f-from" className="text-xs text-muted-foreground">Applied from</Label>
              <Input id="f-from" type="date" className="h-9" value={filters.dateFrom ?? ''} onChange={(e) => setFilter('dateFrom', e.target.value || null)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="f-to" className="text-xs text-muted-foreground">Applied to</Label>
              <Input id="f-to" type="date" className="h-9" value={filters.dateTo ?? ''} onChange={(e) => setFilter('dateTo', e.target.value || null)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="f-smin" className="text-xs text-muted-foreground">Salary at least</Label>
              <Input id="f-smin" type="number" min={0} className="h-9" value={filters.salaryMin ?? ''}
                onChange={(e) => setFilter('salaryMin', e.target.value === '' ? null : Number(e.target.value))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="f-smax" className="text-xs text-muted-foreground">Salary at most</Label>
              <Input id="f-smax" type="number" min={0} className="h-9" value={filters.salaryMax ?? ''}
                onChange={(e) => setFilter('salaryMax', e.target.value === '' ? null : Number(e.target.value))} />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="f-archived" className="text-sm">Show archived</Label>
            <Switch id="f-archived" checked={filters.showArchived} onCheckedChange={(v) => setFilter('showArchived', v)} />
          </div>
        </PopoverContent>
      </Popover>

      <div className="flex items-center gap-1">
        <Select value={sort.field} onValueChange={(v) => setSort({ ...sort, field: v as SortField })}>
          <SelectTrigger className="h-8 w-[140px] border-transparent text-muted-foreground hover:bg-accent focus:text-foreground" aria-label="Sort by">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSort({ ...sort, direction: sort.direction === 'asc' ? 'desc' : 'asc' })}
          aria-label={`Sort direction: ${sort.direction === 'asc' ? 'ascending' : 'descending'}`}
          title={sort.direction === 'asc' ? 'Ascending' : 'Descending'}
        >
          <ArrowDownUp className={cn('transition-transform', sort.direction === 'asc' && 'rotate-180')} />
        </Button>
      </div>

      {count > 0 && (
        <Button variant="ghost" size="sm" onClick={resetFilters}>
          Clear filters ({count})
        </Button>
      )}
    </div>
  );
}
