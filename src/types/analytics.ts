import type { ApplicationStatus } from './database';

export interface DashboardMetrics {
  total: number;
  active: number;
  interviewsScheduled: number;
  offers: number;
  successRate: number;
}

export interface TimeSeriesPoint {
  date: string;
  label: string;
  count: number;
}

export interface StatusCount {
  status: ApplicationStatus;
  label: string;
  count: number;
  color: string;
}

export interface ResponseTimeBucket {
  status: ApplicationStatus;
  label: string;
  averageDays: number;
  samples: number;
  color: string;
}

export interface CompanyCount {
  company: string;
  count: number;
  latestStatus: ApplicationStatus;
}

export interface SalaryStats {
  min: number;
  max: number;
  average: number;
  count: number;
  currency: string;
  ranges: { name: string; min: number; max: number }[];
}

export interface AnalyticsFilters {
  dateFrom: string;
  dateTo: string;
  statuses: ApplicationStatus[];
  location: string;
  jobTypes: string[];
  priorities: string[];
}
