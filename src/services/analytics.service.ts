import { eachDayOfInterval, format, startOfDay, subDays } from 'date-fns';
import { ACTIVE_STATUSES, APPLICATION_STATUSES, NO_RESPONSE_DAYS, RESPONSE_STATUSES, STATUS_META } from '@/lib/constants';
import { daysBetween, toDate, toISODate } from '@/lib/utils';
import type {
  ActivityLog,
  AnalyticsFilters,
  Application,
  ApplicationStatus,
  CompanyCount,
  DashboardMetrics,
  Interview,
  ResponseTimeBucket,
  SalaryStats,
  StatusCount,
  TimeSeriesPoint,
} from '@/types';

/**
 * Pure analytics calculations. Data is fetched via the other services and
 * TanStack Query; these functions only transform it so they are easy to test.
 */

const appDate = (a: Application) => a.applied_date ?? a.created_at.slice(0, 10);

export function successRate(apps: Application[]): number {
  const nonWishlist = apps.filter((a) => a.status !== 'wishlist').length;
  if (nonWishlist === 0) return 0;
  const offers = apps.filter((a) => a.status === 'offer').length;
  return (offers / nonWishlist) * 100;
}

export function computeMetrics(apps: Application[], interviews: Pick<Interview, 'interview_date'>[], now = new Date()): DashboardMetrics {
  return {
    total: apps.length,
    active: apps.filter((a) => ACTIVE_STATUSES.includes(a.status)).length,
    interviewsScheduled: interviews.filter((i) => new Date(i.interview_date) > now).length,
    offers: apps.filter((a) => a.status === 'offer').length,
    successRate: successRate(apps),
  };
}

export function applicationsByDay(apps: Application[], from: Date, to: Date): TimeSeriesPoint[] {
  const counts = new Map<string, number>();
  for (const a of apps) {
    const d = appDate(a);
    counts.set(d, (counts.get(d) ?? 0) + 1);
  }
  const span = daysBetween(from, to);
  return eachDayOfInterval({ start: startOfDay(from), end: startOfDay(to) }).map((day) => {
    const key = toISODate(day);
    return { date: key, label: format(day, span <= 7 ? 'EEE' : 'MMM d'), count: counts.get(key) ?? 0 };
  });
}

export function lastNDays(apps: Application[], n: number, now = new Date()): TimeSeriesPoint[] {
  return applicationsByDay(apps, subDays(now, n - 1), now);
}

export function statusDistribution(apps: Application[]): StatusCount[] {
  return APPLICATION_STATUSES.map((status) => ({
    status,
    label: STATUS_META[status].label,
    color: STATUS_META[status].color,
    count: apps.filter((a) => a.status === status).length,
  }));
}

/**
 * Days from applied_date to the first "response" status.
 * Prefers status_changed entries in activity_log; falls back to updated_at.
 */
export function averageResponseTime(apps: Application[], statusLogs: ActivityLog[]): { buckets: ResponseTimeBucket[]; overall: number | null } {
  const firstResponse = new Map<string, { status: ApplicationStatus; at: string }>();
  for (const log of statusLogs) {
    if (!log.application_id || log.action_type !== 'status_changed') continue;
    const to = (log.action_data as { to?: ApplicationStatus } | null)?.to;
    if (!to || !RESPONSE_STATUSES.includes(to)) continue;
    const existing = firstResponse.get(log.application_id);
    if (!existing || log.created_at < existing.at) firstResponse.set(log.application_id, { status: to, at: log.created_at });
  }

  const samples = new Map<ApplicationStatus, number[]>();
  for (const app of apps) {
    const applied = toDate(app.applied_date);
    if (!applied) continue;
    let response = firstResponse.get(app.id);
    if (!response && RESPONSE_STATUSES.includes(app.status)) response = { status: app.status, at: app.updated_at };
    if (!response) continue;
    const days = Math.max(0, daysBetween(applied, new Date(response.at)));
    samples.set(response.status, [...(samples.get(response.status) ?? []), days]);
  }

  const all: number[] = [];
  const buckets = RESPONSE_STATUSES.map((status) => {
    const values = samples.get(status) ?? [];
    all.push(...values);
    return {
      status,
      label: STATUS_META[status].label,
      color: STATUS_META[status].color,
      samples: values.length,
      averageDays: values.length ? Math.round((values.reduce((s, v) => s + v, 0) / values.length) * 10) / 10 : 0,
    };
  });
  const overall = all.length ? Math.round((all.reduce((s, v) => s + v, 0) / all.length) * 10) / 10 : null;
  return { buckets, overall };
}

export function topCompanies(apps: Application[], limit = 8): CompanyCount[] {
  const map = new Map<string, { count: number; latest: Application }>();
  for (const a of apps) {
    const key = a.company_name.trim();
    const entry = map.get(key);
    if (!entry) map.set(key, { count: 1, latest: a });
    else {
      entry.count++;
      if (a.updated_at > entry.latest.updated_at) entry.latest = a;
    }
  }
  return [...map.entries()]
    .map(([company, { count, latest }]) => ({ company, count, latestStatus: latest.status }))
    .sort((a, b) => b.count - a.count || a.company.localeCompare(b.company))
    .slice(0, limit);
}

const PERIOD_MULTIPLIER: Record<string, number> = { yearly: 1, monthly: 12, hourly: 2080 };

/** Salary stats normalized to yearly amounts in the most common currency. */
export function salaryStats(apps: Application[]): SalaryStats | null {
  const withSalary = apps.filter((a) => a.salary_min != null || a.salary_max != null);
  if (!withSalary.length) return null;

  const currencyCounts = new Map<string, number>();
  for (const a of withSalary) currencyCounts.set(a.salary_currency ?? 'USD', (currencyCounts.get(a.salary_currency ?? 'USD') ?? 0) + 1);
  const currency = [...currencyCounts.entries()].sort((a, b) => b[1] - a[1])[0][0];

  const rows = withSalary
    .filter((a) => (a.salary_currency ?? 'USD') === currency)
    .map((a) => {
      const m = PERIOD_MULTIPLIER[a.salary_period ?? 'yearly'] ?? 1;
      const min = (a.salary_min ?? a.salary_max ?? 0) * m;
      const max = (a.salary_max ?? a.salary_min ?? 0) * m;
      return { name: a.company_name, min, max, mid: (min + max) / 2 };
    });

  return {
    currency,
    count: rows.length,
    min: Math.min(...rows.map((r) => r.min)),
    max: Math.max(...rows.map((r) => r.max)),
    average: Math.round(rows.reduce((s, r) => s + r.mid, 0) / rows.length),
    ranges: rows
      .sort((a, b) => b.mid - a.mid)
      .slice(0, 12)
      .map(({ name, min, max }) => ({ name, min, max })),
  };
}

export function noResponseApplications(apps: Application[], now = new Date()): Application[] {
  const cutoff = toISODate(subDays(now, NO_RESPONSE_DAYS));
  return apps.filter((a) => a.status === 'applied' && !a.is_archived && a.applied_date && a.applied_date <= cutoff);
}

export function applyAnalyticsFilters(apps: Application[], f: AnalyticsFilters): Application[] {
  return apps.filter((a) => {
    const d = appDate(a);
    if (f.dateFrom && d < f.dateFrom) return false;
    if (f.dateTo && d > f.dateTo) return false;
    if (f.statuses.length && !f.statuses.includes(a.status)) return false;
    if (f.priorities.length && !f.priorities.includes(a.priority)) return false;
    if (f.jobTypes.length && (!a.job_type || !f.jobTypes.includes(a.job_type))) return false;
    if (f.location && !`${a.location ?? ''} ${a.location_type ?? ''}`.toLowerCase().includes(f.location.toLowerCase())) return false;
    return true;
  });
}

export const analyticsService = {
  successRate,
  computeMetrics,
  applicationsByDay,
  lastNDays,
  statusDistribution,
  averageResponseTime,
  topCompanies,
  salaryStats,
  noResponseApplications,
  applyAnalyticsFilters,
};
