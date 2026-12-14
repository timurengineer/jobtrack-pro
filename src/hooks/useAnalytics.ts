import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { applicationsService } from '@/services/applications.service';
import { analyticsService } from '@/services/analytics.service';
import type { AnalyticsFilters } from '@/types';
import { useApplications } from './useApplications';
import { useAllInterviews } from './useInterviews';

export function useStatusHistory() {
  return useQuery({ queryKey: ['activity', 'status-history'], queryFn: () => applicationsService.statusHistory() });
}

export function useDashboardData() {
  const apps = useApplications();
  const interviews = useAllInterviews();

  const data = useMemo(() => {
    const list = (apps.data ?? []).filter((a) => !a.is_archived);
    return {
      applications: list,
      metrics: analyticsService.computeMetrics(list, interviews.data ?? []),
      week: analyticsService.lastNDays(list, 7),
      timeline: analyticsService.lastNDays(list, 30),
      status: analyticsService.statusDistribution(list),
      noResponse: analyticsService.noResponseApplications(list),
    };
  }, [apps.data, interviews.data]);

  return {
    ...data,
    isLoading: apps.isLoading || interviews.isLoading,
    error: apps.error ?? interviews.error,
    refetch: () => {
      apps.refetch();
      interviews.refetch();
    },
  };
}

export function useAnalytics(filters: AnalyticsFilters) {
  const apps = useApplications();
  const history = useStatusHistory();

  const data = useMemo(() => {
    const filtered = analyticsService.applyAnalyticsFilters(apps.data ?? [], filters);
    const from = new Date(`${filters.dateFrom}T00:00:00`);
    const to = new Date(`${filters.dateTo}T00:00:00`);
    return {
      applications: filtered,
      overTime: analyticsService.applicationsByDay(filtered, from, to),
      status: analyticsService.statusDistribution(filtered),
      successRate: analyticsService.successRate(filtered),
      responseTime: analyticsService.averageResponseTime(filtered, history.data ?? []),
      topCompanies: analyticsService.topCompanies(filtered),
      salary: analyticsService.salaryStats(filtered),
    };
  }, [apps.data, history.data, filters]);

  return {
    ...data,
    isLoading: apps.isLoading || history.isLoading,
    error: apps.error ?? history.error,
    refetch: () => {
      apps.refetch();
      history.refetch();
    },
  };
}
