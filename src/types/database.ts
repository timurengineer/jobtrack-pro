/**
 * Hand-maintained Supabase types matching supabase/migrations/0001_initial_schema.sql.
 * Regenerate with: supabase gen types typescript --project-id <id> > src/types/database.ts
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type ApplicationStatus =
  | 'wishlist'
  | 'applied'
  | 'phone_screen'
  | 'technical_interview'
  | 'final_interview'
  | 'offer'
  | 'rejected';
export type ApplicationPriority = 'high' | 'medium' | 'low';
export type JobType = 'full_time' | 'part_time' | 'contract' | 'internship' | 'freelance';
export type LocationType = 'onsite' | 'remote' | 'hybrid';
export type DocumentType = 'resume' | 'cover_letter' | 'portfolio' | 'certificate' | 'other';
export type InterviewType = 'phone' | 'technical' | 'behavioral' | 'final' | 'hr' | 'other';
export type ReminderType = 'follow_up' | 'interview' | 'deadline' | 'custom';
export type NotificationType =
  | 'interview_reminder'
  | 'follow_up_reminder'
  | 'no_response_alert'
  | 'daily_summary'
  | 'system';
export type AppTheme = 'light' | 'dark' | 'system';
export type DefaultView = 'kanban' | 'table' | 'calendar';

type Table<Row, Required extends keyof Row, Generated extends keyof Row> = {
  Row: Row;
  Insert: Pick<Row, Required> & Partial<Omit<Row, Required>>;
  Update: Partial<Omit<Row, Generated>> & Partial<Pick<Row, Generated>>;
  Relationships: [];
};

export type ProfileRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  current_position: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  portfolio_url: string | null;
  avatar_url: string | null;
  default_view: DefaultView;
  email_notifications: boolean;
  reminder_frequency: number;
  theme: AppTheme;
  language: string;
  created_at: string;
  updated_at: string;
};

export type ApplicationRow = {
  id: string;
  user_id: string;
  company_name: string;
  company_logo_url: string | null;
  position: string;
  job_url: string | null;
  company_website: string | null;
  location: string | null;
  location_type: LocationType | null;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string | null;
  salary_period: string | null;
  job_type: JobType | null;
  status: ApplicationStatus;
  priority: ApplicationPriority;
  applied_date: string | null;
  job_deadline: string | null;
  expected_response_date: string | null;
  required_skills: string[] | null;
  job_description: string | null;
  notes: string | null;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
};

export type ContactRow = {
  id: string;
  user_id: string;
  application_id: string;
  name: string;
  role: string | null;
  email: string | null;
  phone: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type DocumentRow = {
  id: string;
  user_id: string;
  application_id: string;
  file_name: string;
  storage_path: string;
  file_url: string | null;
  file_type: DocumentType;
  mime_type: string | null;
  file_size: number | null;
  uploaded_at: string;
};

export type InterviewRow = {
  id: string;
  user_id: string;
  application_id: string;
  interview_type: InterviewType;
  interview_date: string;
  duration: number | null;
  timezone: string | null;
  interviewer_names: string[] | null;
  location: string | null;
  meeting_url: string | null;
  preparation_notes: string | null;
  feedback: string | null;
  created_at: string;
  updated_at: string;
};

export type ActivityLogRow = {
  id: string;
  user_id: string;
  application_id: string | null;
  action_type: string;
  action_data: Json;
  created_at: string;
};

export type ReminderRow = {
  id: string;
  user_id: string;
  application_id: string | null;
  interview_id: string | null;
  reminder_type: ReminderType;
  reminder_date: string;
  message: string;
  is_sent: boolean;
  created_at: string;
  updated_at: string;
};

export type NotificationRow = {
  id: string;
  user_id: string;
  application_id: string | null;
  type: NotificationType;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<ProfileRow, 'id', 'id' | 'created_at' | 'updated_at'>;
      applications: Table<ApplicationRow, 'user_id' | 'company_name' | 'position', 'id' | 'user_id' | 'created_at' | 'updated_at'>;
      contacts: Table<ContactRow, 'user_id' | 'application_id' | 'name', 'id' | 'user_id' | 'created_at' | 'updated_at'>;
      documents: Table<DocumentRow, 'user_id' | 'application_id' | 'file_name' | 'storage_path', 'id' | 'user_id' | 'uploaded_at'>;
      interviews: Table<InterviewRow, 'user_id' | 'application_id' | 'interview_type' | 'interview_date', 'id' | 'user_id' | 'created_at' | 'updated_at'>;
      activity_log: Table<ActivityLogRow, 'user_id' | 'action_type', 'id' | 'user_id' | 'created_at'>;
      reminders: Table<ReminderRow, 'user_id' | 'reminder_type' | 'reminder_date' | 'message', 'id' | 'user_id' | 'created_at' | 'updated_at'>;
      notifications: Table<NotificationRow, 'user_id' | 'type' | 'title' | 'message', 'id' | 'user_id' | 'created_at'>;
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: {
      application_status: ApplicationStatus;
      application_priority: ApplicationPriority;
      job_type: JobType;
      location_type: LocationType;
      document_type: DocumentType;
      interview_type: InterviewType;
      reminder_type: ReminderType;
      notification_type: NotificationType;
      app_theme: AppTheme;
      default_view: DefaultView;
    };
    CompositeTypes: { [_ in never]: never };
  };
};

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row'];
export type TablesInsert<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert'];
export type TablesUpdate<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update'];
