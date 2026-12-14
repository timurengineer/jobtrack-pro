import type { Application, ApplicationFiltersState, SortState } from '@/types';
import { PRIORITY_META, STATUS_META } from './constants';
import { stripHtml } from './utils';

export const DEFAULT_FILTERS: ApplicationFiltersState = {
  search: '',
  statuses: [],
  priorities: [],
  jobTypes: [],
  locationTypes: [],
  location: '',
  dateFrom: null,
  dateTo: null,
  salaryMin: null,
  salaryMax: null,
  showArchived: false,
};

export const DEFAULT_SORT: SortState = { field: 'updated_at', direction: 'desc' };

export function matchesSearch(app: Application, term: string): boolean {
  const q = term.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    app.company_name,
    app.position,
    app.location ?? '',
    (app.required_skills ?? []).join(' '),
    stripHtml(app.notes),
  ]
    .join(' ')
    .toLowerCase();
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

export function applyFilters(apps: Application[], f: ApplicationFiltersState): Application[] {
  return apps.filter((a) => {
    if (!f.showArchived && a.is_archived) return false;
    if (f.statuses.length && !f.statuses.includes(a.status)) return false;
    if (f.priorities.length && !f.priorities.includes(a.priority)) return false;
    if (f.jobTypes.length && (!a.job_type || !f.jobTypes.includes(a.job_type))) return false;
    if (f.locationTypes.length && (!a.location_type || !f.locationTypes.includes(a.location_type))) return false;
    if (f.location && !(a.location ?? '').toLowerCase().includes(f.location.toLowerCase())) return false;
    const refDate = a.applied_date ?? a.created_at.slice(0, 10);
    if (f.dateFrom && refDate < f.dateFrom) return false;
    if (f.dateTo && refDate > f.dateTo) return false;
    if (f.salaryMin != null && (a.salary_max ?? a.salary_min ?? -1) < f.salaryMin) return false;
    if (f.salaryMax != null && (a.salary_min ?? a.salary_max ?? Number.MAX_SAFE_INTEGER) > f.salaryMax) return false;
    return matchesSearch(a, f.search);
  });
}

export function sortApplications(apps: Application[], sort: SortState): Application[] {
  const dir = sort.direction === 'asc' ? 1 : -1;
  const value = (a: Application): string | number | null => {
    switch (sort.field) {
      case 'status':
        return STATUS_META[a.status].order;
      case 'priority':
        return PRIORITY_META[a.priority].order;
      case 'company_name':
        return a.company_name.toLowerCase();
      default:
        return a[sort.field];
    }
  };
  return [...apps].sort((x, y) => {
    const a = value(x);
    const b = value(y);
    if (a == null && b == null) return 0;
    if (a == null) return 1; // nulls last regardless of direction
    if (b == null) return -1;
    if (a < b) return -1 * dir;
    if (a > b) return 1 * dir;
    return 0;
  });
}

export function activeFilterCount(f: ApplicationFiltersState): number {
  return (
    f.statuses.length +
    f.priorities.length +
    f.jobTypes.length +
    f.locationTypes.length +
    (f.location ? 1 : 0) +
    (f.dateFrom ? 1 : 0) +
    (f.dateTo ? 1 : 0) +
    (f.salaryMin != null ? 1 : 0) +
    (f.salaryMax != null ? 1 : 0) +
    (f.showArchived ? 1 : 0)
  );
}
