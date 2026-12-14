import { z } from 'zod';
import {
  ALLOWED_FILE_EXTENSIONS,
  ALLOWED_MIME_TYPES,
  APPLICATION_STATUSES,
  CURRENCIES,
  DEFAULT_VIEWS,
  DOCUMENT_TYPES,
  INTERVIEW_TYPES,
  JOB_TYPES,
  LOCATION_TYPES,
  MAX_FILE_SIZE,
  PRIORITIES,
  REMINDER_TYPES,
  SALARY_PERIODS,
} from './constants';

// ---------------------------------------------------------------------------
// Reusable field helpers
// ---------------------------------------------------------------------------
const emptyToNull = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? null : v);

const optionalText = (max = 255) =>
  z.preprocess(emptyToNull, z.string().trim().max(max, `Must be ${max} characters or fewer`).nullable().optional());

const optionalUrl = z.preprocess(
  emptyToNull,
  z
    .string()
    .trim()
    .url('Enter a valid URL (https://…)')
    .refine((v) => /^https?:\/\//i.test(v), 'URL must start with http:// or https://')
    .nullable()
    .optional(),
);

const optionalEmail = z.preprocess(emptyToNull, z.string().trim().email('Enter a valid email').max(255).nullable().optional());

const optionalPhone = z.preprocess(
  emptyToNull,
  z
    .string()
    .trim()
    .max(50)
    .regex(/^[+\d][\d\s().-]{4,}$/, 'Enter a valid phone number')
    .nullable()
    .optional(),
);

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a valid date').refine((v) => !Number.isNaN(Date.parse(v)), 'Invalid date');
const optionalDate = z.preprocess(emptyToNull, isoDate.nullable().optional());

const optionalInt = z.preprocess(
  (v) => (v === '' || v === null || v === undefined || (typeof v === 'number' && Number.isNaN(v)) ? null : Number(v)),
  z.number({ invalid_type_error: 'Must be a number' }).int('Must be a whole number').min(0, 'Must be positive').max(1_000_000_000).nullable().optional(),
);

const optionalHtml = z.preprocess(emptyToNull, z.string().max(100_000, 'Content is too long').nullable().optional());

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------
export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be 72 characters or fewer')
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/\d/, 'Password must contain a number');

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    full_name: z.string().trim().min(2, 'Enter your full name').max(255),
    email: z.string().trim().min(1, 'Email is required').email('Enter a valid email'),
    password: passwordSchema,
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, { message: 'Passwords do not match', path: ['confirm_password'] });
export type RegisterInput = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email'),
});
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({ password: passwordSchema, confirm_password: z.string() })
  .refine((d) => d.password === d.confirm_password, { message: 'Passwords do not match', path: ['confirm_password'] });
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

// ---------------------------------------------------------------------------
// Profile & preferences
// ---------------------------------------------------------------------------
export const profileSchema = z.object({
  full_name: optionalText(255),
  email: z.string().trim().email('Enter a valid email').max(255),
  phone: optionalPhone,
  current_position: optionalText(255),
  linkedin_url: optionalUrl,
  github_url: optionalUrl,
  portfolio_url: optionalUrl,
  avatar_url: optionalUrl,
});
export type ProfileInput = z.output<typeof profileSchema>;
export type ProfileFormValues = z.input<typeof profileSchema>;

export const preferencesSchema = z.object({
  default_view: z.enum(DEFAULT_VIEWS),
  email_notifications: z.boolean(),
  reminder_frequency: z.coerce.number().int().min(1, 'At least 1 day').max(30, 'At most 30 days'),
  theme: z.enum(['light', 'dark', 'system']),
  language: z.enum(['en', 'uz']),
});
export type PreferencesInput = z.infer<typeof preferencesSchema>;

// ---------------------------------------------------------------------------
// Applications
// ---------------------------------------------------------------------------
export const applicationBaseSchema = z.object({
  company_name: z.string().trim().min(1, 'Company name is required').max(255),
  position: z.string().trim().min(1, 'Position title is required').max(255),
  job_url: optionalUrl,
  company_website: optionalUrl,
  company_logo_url: optionalUrl,
  location: optionalText(255),
  location_type: z.preprocess(emptyToNull, z.enum(LOCATION_TYPES).nullable().optional()),
  salary_min: optionalInt,
  salary_max: optionalInt,
  salary_currency: z.preprocess(emptyToNull, z.enum(CURRENCIES).nullable().optional()),
  salary_period: z.preprocess(emptyToNull, z.enum(SALARY_PERIODS).nullable().optional()),
  job_type: z.preprocess(emptyToNull, z.enum(JOB_TYPES).nullable().optional()),
  status: z.enum(APPLICATION_STATUSES, { required_error: 'Status is required' }),
  priority: z.enum(PRIORITIES),
  applied_date: optionalDate,
  job_deadline: optionalDate,
  expected_response_date: optionalDate,
  required_skills: z.array(z.string().trim().min(1).max(50)).max(50, 'Up to 50 skills').default([]),
  job_description: optionalHtml,
  notes: optionalHtml,
  is_archived: z.boolean().optional(),
});

type ApplicationShape = Partial<z.output<typeof applicationBaseSchema>>;

function refineApplication(data: ApplicationShape, ctx: z.RefinementCtx) {
  if (data.salary_min != null && data.salary_max != null && data.salary_min > data.salary_max) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['salary_max'], message: 'Max salary must be ≥ min salary' });
  }
  if (data.status && data.status !== 'wishlist' && !data.applied_date) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['applied_date'], message: 'Applied date is required for this status' });
  }
  if (data.applied_date) {
    const tomorrow = new Date();
    tomorrow.setHours(23, 59, 59, 999);
    if (new Date(`${data.applied_date}T00:00:00`) > tomorrow) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['applied_date'], message: 'Applied date cannot be in the future' });
    }
  }
  if (data.applied_date && data.expected_response_date && data.expected_response_date < data.applied_date) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['expected_response_date'],
      message: 'Expected response date must be after the applied date',
    });
  }
}

export const applicationCreateSchema = applicationBaseSchema.superRefine(refineApplication);
export const applicationUpdateSchema = applicationBaseSchema.partial().superRefine(refineApplication);
export type ApplicationCreateInput = z.output<typeof applicationCreateSchema>;
export type ApplicationUpdateInput = z.output<typeof applicationUpdateSchema>;

/** Optional contacts captured in the application form. */
export const quickContactsSchema = z.object({
  recruiter_name: optionalText(255),
  recruiter_email: optionalEmail,
  recruiter_phone: optionalPhone,
  hiring_manager_name: optionalText(255),
});

export const applicationFormSchema = applicationBaseSchema.merge(quickContactsSchema).superRefine((data, ctx) => {
  refineApplication(data, ctx);
  if ((data.recruiter_email || data.recruiter_phone) && !data.recruiter_name) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['recruiter_name'], message: 'Add the recruiter name' });
  }
});
export type ApplicationFormValues = z.input<typeof applicationFormSchema>;
export type ApplicationFormOutput = z.output<typeof applicationFormSchema>;

// ---------------------------------------------------------------------------
// Contacts
// ---------------------------------------------------------------------------
export const contactSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(255),
  role: optionalText(100),
  email: optionalEmail,
  phone: optionalPhone,
  notes: optionalText(5000),
});
export type ContactInput = z.output<typeof contactSchema>;
export type ContactFormValues = z.input<typeof contactSchema>;

// ---------------------------------------------------------------------------
// Interviews
// ---------------------------------------------------------------------------
export const interviewSchema = z.object({
  interview_type: z.enum(INTERVIEW_TYPES),
  interview_date: z
    .string()
    .min(1, 'Date and time are required')
    .refine((v) => !Number.isNaN(Date.parse(v)), 'Invalid date/time'),
  duration: z.coerce.number().int().min(5, 'At least 5 minutes').max(1440, 'At most 24 hours'),
  timezone: z.string().trim().max(100).default('UTC'),
  interviewer_names: z.array(z.string().trim().min(1).max(100)).max(20).default([]),
  location: optionalText(500),
  meeting_url: optionalUrl,
  preparation_notes: optionalHtml,
  feedback: optionalHtml,
});
export type InterviewInput = z.output<typeof interviewSchema>;
export type InterviewFormValues = z.input<typeof interviewSchema>;

// ---------------------------------------------------------------------------
// Reminders
// ---------------------------------------------------------------------------
export const reminderSchema = z.object({
  application_id: z.string().uuid().nullable().optional(),
  reminder_type: z.enum(REMINDER_TYPES),
  reminder_date: z
    .string()
    .min(1, 'Date and time are required')
    .refine((v) => !Number.isNaN(Date.parse(v)), 'Invalid date/time'),
  message: z.string().trim().min(1, 'Message is required').max(1000),
});
export type ReminderInput = z.output<typeof reminderSchema>;
export type ReminderFormValues = z.input<typeof reminderSchema>;

// ---------------------------------------------------------------------------
// Documents
// ---------------------------------------------------------------------------
export function validateFile(file: File): string | null {
  if (file.size > MAX_FILE_SIZE) return `${file.name} is larger than 5 MB`;
  const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
  const mimeOk = (ALLOWED_MIME_TYPES as readonly string[]).includes(file.type);
  const extOk = (ALLOWED_FILE_EXTENSIONS as readonly string[]).includes(ext);
  if (!mimeOk || !extOk) return `${file.name}: only PDF, DOC, DOCX, PNG and JPG files are allowed`;
  return null;
}

export const documentUploadSchema = z.object({
  application_id: z.string().uuid(),
  file_type: z.enum(DOCUMENT_TYPES),
  file: z.custom<File>((v) => typeof File !== 'undefined' && v instanceof File, 'Select a file').superRefine((file, ctx) => {
    const error = validateFile(file);
    if (error) ctx.addIssue({ code: z.ZodIssueCode.custom, message: error });
  }),
});
export type DocumentUploadInput = z.infer<typeof documentUploadSchema>;

export const deleteAccountSchema = z.object({
  confirm: z.literal('DELETE', { errorMap: () => ({ message: 'Type DELETE to confirm' }) }),
});
