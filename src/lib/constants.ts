import type {
  ApplicationPriority,
  ApplicationStatus,
  DefaultView,
  DocumentType,
  InterviewType,
  JobType,
  LocationType,
  NotificationType,
  ReminderType,
} from '@/types';

export const APP_NAME = 'JobTrack Pro';

export const APPLICATION_STATUSES = [
  'wishlist',
  'applied',
  'phone_screen',
  'technical_interview',
  'final_interview',
  'offer',
  'rejected',
] as const satisfies readonly ApplicationStatus[];

export const STATUS_META: Record<ApplicationStatus, { label: string; color: string; order: number }> = {
  wishlist: { label: 'Wishlist', color: '#91918E', order: 0 },
  applied: { label: 'Applied', color: '#337EA9', order: 1 },
  phone_screen: { label: 'Phone Screen', color: '#2A9D99', order: 2 },
  technical_interview: { label: 'Technical Interview', color: '#D9730D', order: 3 },
  final_interview: { label: 'Final Interview', color: '#9065B0', order: 4 },
  offer: { label: 'Offer', color: '#0F9F6E', order: 5 },
  rejected: { label: 'Rejected', color: '#D44C47', order: 6 },
};

export const ACTIVE_STATUSES: ApplicationStatus[] = ['applied', 'phone_screen', 'technical_interview', 'final_interview'];
export const RESPONSE_STATUSES: ApplicationStatus[] = [
  'phone_screen',
  'technical_interview',
  'final_interview',
  'offer',
  'rejected',
];

export const PRIORITIES = ['high', 'medium', 'low'] as const satisfies readonly ApplicationPriority[];
export const PRIORITY_META: Record<ApplicationPriority, { label: string; color: string; order: number }> = {
  high: { label: 'High', color: '#D44C47', order: 0 },
  medium: { label: 'Medium', color: '#CB912F', order: 1 },
  low: { label: 'Low', color: '#91918E', order: 2 },
};

export const JOB_TYPES = ['full_time', 'part_time', 'contract', 'internship', 'freelance'] as const satisfies readonly JobType[];
export const JOB_TYPE_LABELS: Record<JobType, string> = {
  full_time: 'Full-time',
  part_time: 'Part-time',
  contract: 'Contract',
  internship: 'Internship',
  freelance: 'Freelance',
};

export const LOCATION_TYPES = ['onsite', 'remote', 'hybrid'] as const satisfies readonly LocationType[];
export const LOCATION_TYPE_LABELS: Record<LocationType, string> = {
  onsite: 'On-site',
  remote: 'Remote',
  hybrid: 'Hybrid',
};

export const SALARY_PERIODS = ['yearly', 'monthly', 'hourly'] as const;
export type SalaryPeriod = (typeof SALARY_PERIODS)[number];
export const SALARY_PERIOD_LABELS: Record<SalaryPeriod, string> = { yearly: '/yr', monthly: '/mo', hourly: '/hr' };
export const CURRENCIES = ['USD', 'EUR', 'GBP', 'UZS', 'RUB', 'CAD', 'AUD', 'INR', 'JPY'] as const;

export const DOCUMENT_TYPES = ['resume', 'cover_letter', 'portfolio', 'certificate', 'other'] as const satisfies readonly DocumentType[];
export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  resume: 'Resume',
  cover_letter: 'Cover Letter',
  portfolio: 'Portfolio',
  certificate: 'Certificate',
  other: 'Other',
};

export const INTERVIEW_TYPES = ['phone', 'technical', 'behavioral', 'final', 'hr', 'other'] as const satisfies readonly InterviewType[];
export const INTERVIEW_TYPE_LABELS: Record<InterviewType, string> = {
  phone: 'Phone',
  technical: 'Technical',
  behavioral: 'Behavioral',
  final: 'Final',
  hr: 'HR',
  other: 'Other',
};

export const REMINDER_TYPES = ['follow_up', 'interview', 'deadline', 'custom'] as const satisfies readonly ReminderType[];
export const REMINDER_TYPE_LABELS: Record<ReminderType, string> = {
  follow_up: 'Follow-up',
  interview: 'Interview',
  deadline: 'Deadline',
  custom: 'Custom',
};

export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
  interview_reminder: 'Interview reminder',
  follow_up_reminder: 'Follow-up reminder',
  no_response_alert: 'No response',
  daily_summary: 'Daily summary',
  system: 'System',
};

export const DEFAULT_VIEWS = ['kanban', 'table', 'calendar'] as const satisfies readonly DefaultView[];

export const CALENDAR_COLORS = {
  interview: '#9065B0',
  deadline: '#D44C47',
  reminder: '#D9730D',
  expected_response: '#337EA9',
} as const;

export const MAX_FILE_SIZE = 5 * 1024 * 1024;
export const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg',
  'image/jpg',
] as const;
export const ALLOWED_FILE_EXTENSIONS = ['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg'] as const;
export const STORAGE_BUCKET = 'documents';

export const PAGE_SIZE = 20;
export const NO_RESPONSE_DAYS = 14;

export const ACTIVITY_LABELS: Record<string, string> = {
  application_created: 'Application created',
  application_updated: 'Application updated',
  status_changed: 'Status changed',
  application_deleted: 'Application deleted',
  contact_added: 'Contact added',
  contact_updated: 'Contact updated',
  contact_deleted: 'Contact deleted',
  document_uploaded: 'Document uploaded',
  document_deleted: 'Document deleted',
  interview_scheduled: 'Interview scheduled',
  interview_rescheduled: 'Interview rescheduled',
  interview_updated: 'Interview updated',
  interview_deleted: 'Interview deleted',
  reminder_created: 'Reminder created',
  reminder_sent: 'Reminder sent',
  notes_updated: 'Notes updated',
};

export const QUERY_KEYS = {
  profile: (userId?: string) => ['profile', userId] as const,
  applications: ['applications'] as const,
  application: (id: string) => ['applications', id] as const,
  contacts: (applicationId: string) => ['contacts', applicationId] as const,
  documents: (applicationId: string) => ['documents', applicationId] as const,
  interviews: (applicationId?: string) => ['interviews', applicationId ?? 'all'] as const,
  reminders: (applicationId?: string) => ['reminders', applicationId ?? 'all'] as const,
  activity: (applicationId?: string) => ['activity', applicationId ?? 'all'] as const,
  notifications: ['notifications'] as const,
};

export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  authCallback: '/auth/callback',
  dashboard: '/dashboard',
  applications: '/applications',
  application: (id: string) => `/applications/${id}`,
  analytics: '/analytics',
  settings: '/settings',
} as const;
