import type {
  ActivityLogRow,
  ApplicationPriority,
  ApplicationRow,
  ApplicationStatus,
  ContactRow,
  DocumentRow,
  InterviewRow,
  JobType,
  LocationType,
  ReminderRow,
} from './database';

export type Application = ApplicationRow;
export type Contact = ContactRow;
export type AppDocument = DocumentRow;
export type Interview = InterviewRow;
export type Reminder = ReminderRow;
export type ActivityLog = ActivityLogRow;

export interface InterviewWithApplication extends Interview {
  applications: Pick<Application, 'id' | 'company_name' | 'position'> | null;
}

export interface ReminderWithApplication extends Reminder {
  applications: Pick<Application, 'id' | 'company_name' | 'position'> | null;
}

export type SortField =
  | 'applied_date'
  | 'created_at'
  | 'updated_at'
  | 'salary_min'
  | 'salary_max'
  | 'company_name'
  | 'status'
  | 'priority';

export type SortDirection = 'asc' | 'desc';

export interface ApplicationFiltersState {
  search: string;
  statuses: ApplicationStatus[];
  priorities: ApplicationPriority[];
  jobTypes: JobType[];
  locationTypes: LocationType[];
  location: string;
  dateFrom: string | null;
  dateTo: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  showArchived: boolean;
}

export interface SortState {
  field: SortField;
  direction: SortDirection;
}

export type CalendarEventKind = 'interview' | 'deadline' | 'reminder' | 'expected_response';

export interface CalendarEventMeta {
  kind: CalendarEventKind;
  applicationId: string | null;
  entityId: string;
  title: string;
  description?: string;
}
