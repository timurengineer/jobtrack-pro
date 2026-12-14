-- =====================================================================
-- JobTrack Pro — initial schema
-- Tables, enums, triggers, indexes, RLS, storage bucket + policies,
-- realtime publication. Safe to run on a fresh Supabase project.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------
create type application_status as enum (
  'wishlist',
  'applied',
  'phone_screen',
  'technical_interview',
  'final_interview',
  'offer',
  'rejected'
);

create type application_priority as enum ('high', 'medium', 'low');

create type job_type as enum ('full_time', 'part_time', 'contract', 'internship', 'freelance');

create type location_type as enum ('onsite', 'remote', 'hybrid');

create type document_type as enum ('resume', 'cover_letter', 'portfolio', 'certificate', 'other');

create type interview_type as enum ('phone', 'technical', 'behavioral', 'final', 'hr', 'other');

create type reminder_type as enum ('follow_up', 'interview', 'deadline', 'custom');

create type notification_type as enum (
  'interview_reminder',
  'follow_up_reminder',
  'no_response_alert',
  'daily_summary',
  'system'
);

create type app_theme as enum ('light', 'dark', 'system');

create type default_view as enum ('kanban', 'table', 'calendar');

-- ---------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name varchar(255),
  email varchar(255),
  phone varchar(50),
  current_position varchar(255),
  linkedin_url text,
  github_url text,
  portfolio_url text,
  avatar_url text,
  default_view default_view not null default 'kanban',
  email_notifications boolean not null default true,
  reminder_frequency integer not null default 3,
  theme app_theme not null default 'system',
  language varchar(10) not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint reminder_frequency_range check (reminder_frequency between 1 and 30),
  constraint language_supported check (language in ('en', 'uz'))
);

create table applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company_name varchar(255) not null,
  company_logo_url text,
  position varchar(255) not null,
  job_url text,
  company_website text,
  location varchar(255),
  location_type location_type,
  salary_min integer,
  salary_max integer,
  salary_currency varchar(10) default 'USD',
  salary_period varchar(30) default 'yearly',
  job_type job_type,
  status application_status not null default 'wishlist',
  priority application_priority not null default 'medium',
  applied_date date,
  job_deadline date,
  expected_response_date date,
  required_skills text[] default '{}',
  job_description text,
  notes text,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint salary_range_valid check (
    salary_min is null or salary_max is null or salary_min <= salary_max
  ),
  constraint salary_non_negative check (
    (salary_min is null or salary_min >= 0) and (salary_max is null or salary_max >= 0)
  ),
  constraint salary_period_valid check (
    salary_period is null or salary_period in ('yearly', 'monthly', 'hourly')
  ),
  constraint applied_date_required_after_wishlist check (
    status = 'wishlist' or applied_date is not null
  )
);

create table contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  application_id uuid not null references applications(id) on delete cascade,
  name varchar(255) not null,
  role varchar(100),
  email varchar(255),
  phone varchar(50),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  application_id uuid not null references applications(id) on delete cascade,
  file_name varchar(255) not null,
  storage_path text not null,
  file_url text,
  file_type document_type not null default 'other',
  mime_type varchar(100),
  file_size integer,
  uploaded_at timestamptz not null default now(),

  constraint file_size_limit check (file_size is null or file_size <= 5242880)
);

create table interviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  application_id uuid not null references applications(id) on delete cascade,
  interview_type interview_type not null,
  interview_date timestamptz not null,
  duration integer default 60,
  timezone varchar(100) default 'UTC',
  interviewer_names text[] default '{}',
  location text,
  meeting_url text,
  preparation_notes text,
  feedback text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint duration_positive check (duration is null or duration between 5 and 1440)
);

-- NOTE: application_id is nullable with ON DELETE SET NULL (instead of
-- NOT NULL / CASCADE) so that "application_deleted" entries survive the
-- deletion of the application they describe.
create table activity_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  application_id uuid references applications(id) on delete set null,
  action_type varchar(80) not null,
  action_data jsonb default '{}',
  created_at timestamptz not null default now()
);

create table reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  application_id uuid references applications(id) on delete cascade,
  interview_id uuid references interviews(id) on delete cascade,
  reminder_type reminder_type not null,
  reminder_date timestamptz not null,
  message text not null,
  is_sent boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  application_id uuid references applications(id) on delete cascade,
  type notification_type not null,
  title varchar(255) not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------
create index applications_user_id_idx on applications(user_id);
create index applications_status_idx on applications(status);
create index applications_priority_idx on applications(priority);
create index applications_applied_date_idx on applications(applied_date);
create index applications_company_name_idx on applications(company_name);
create index contacts_application_id_idx on contacts(application_id);
create index documents_application_id_idx on documents(application_id);
create index interviews_application_id_idx on interviews(application_id);
create index interviews_date_idx on interviews(interview_date);
create index reminders_user_date_idx on reminders(user_id, reminder_date);
create index notifications_user_read_idx on notifications(user_id, is_read);
create index activity_log_application_id_idx on activity_log(application_id);

-- Extra indexes used by RLS filters (user_id = auth.uid()) on child tables
create index contacts_user_id_idx on contacts(user_id);
create index documents_user_id_idx on documents(user_id);
create index interviews_user_id_idx on interviews(user_id);
create index activity_log_user_created_idx on activity_log(user_id, created_at desc);
create index reminders_due_idx on reminders(reminder_date) where is_sent = false;
create index reminders_interview_id_idx on reminders(interview_id);
create index notifications_user_created_idx on notifications(user_id, created_at desc);

-- ---------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on profiles
  for each row execute function public.set_updated_at();
create trigger applications_set_updated_at before update on applications
  for each row execute function public.set_updated_at();
create trigger contacts_set_updated_at before update on contacts
  for each row execute function public.set_updated_at();
create trigger interviews_set_updated_at before update on interviews
  for each row execute function public.set_updated_at();
create trigger reminders_set_updated_at before update on reminders
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Profile auto-create after signup
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep profile email in sync when the auth email changes
create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email is distinct from old.email then
    update public.profiles set email = new.email where id = new.id;
  end if;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row execute function public.handle_user_email_change();

-- ---------------------------------------------------------------------
-- Child-row ownership guard: the parent application must belong to the
-- same user as the child row (prevents attaching rows to someone else's
-- application even if user_id is spoofed to auth.uid()).
-- ---------------------------------------------------------------------
create or replace function public.owns_application(p_application_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select p_application_id is null
    or exists (
      select 1 from public.applications a
      where a.id = p_application_id and a.user_id = auth.uid()
    );
$$;

-- ---------------------------------------------------------------------
-- Activity logging (database-side so it can never be skipped)
-- SECURITY DEFINER: rows are always stamped with the owning user's id
-- taken from the affected row, which RLS has already authorized.
-- ---------------------------------------------------------------------
create or replace function public.log_activity(
  p_user_id uuid,
  p_application_id uuid,
  p_action text,
  p_data jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Skip while the user itself is being deleted (cascade from auth.users)
  if not exists (select 1 from auth.users where id = p_user_id) then
    return;
  end if;
  -- Skip if the application vanished (cascade delete of children)
  if p_application_id is not null
     and not exists (select 1 from public.applications where id = p_application_id) then
    return;
  end if;
  insert into public.activity_log (user_id, application_id, action_type, action_data)
  values (p_user_id, p_application_id, p_action, coalesce(p_data, '{}'::jsonb));
end;
$$;

create or replace function public.trg_applications_activity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  changed text[] := '{}';
begin
  if tg_op = 'INSERT' then
    perform public.log_activity(new.user_id, new.id, 'application_created',
      jsonb_build_object('company_name', new.company_name, 'position', new.position, 'status', new.status));
    return new;
  elsif tg_op = 'UPDATE' then
    if new.status is distinct from old.status then
      perform public.log_activity(new.user_id, new.id, 'status_changed',
        jsonb_build_object('from', old.status, 'to', new.status));
    end if;
    if new.notes is distinct from old.notes then
      perform public.log_activity(new.user_id, new.id, 'notes_updated', '{}'::jsonb);
    end if;
    if new.company_name is distinct from old.company_name then changed := array_append(changed, 'company_name'); end if;
    if new.position is distinct from old.position then changed := array_append(changed, 'position'); end if;
    if new.priority is distinct from old.priority then changed := array_append(changed, 'priority'); end if;
    if new.location is distinct from old.location or new.location_type is distinct from old.location_type then changed := array_append(changed, 'location'); end if;
    if new.salary_min is distinct from old.salary_min or new.salary_max is distinct from old.salary_max
       or new.salary_currency is distinct from old.salary_currency or new.salary_period is distinct from old.salary_period then changed := array_append(changed, 'salary'); end if;
    if new.job_type is distinct from old.job_type then changed := array_append(changed, 'job_type'); end if;
    if new.applied_date is distinct from old.applied_date then changed := array_append(changed, 'applied_date'); end if;
    if new.job_deadline is distinct from old.job_deadline then changed := array_append(changed, 'job_deadline'); end if;
    if new.expected_response_date is distinct from old.expected_response_date then changed := array_append(changed, 'expected_response_date'); end if;
    if new.job_description is distinct from old.job_description then changed := array_append(changed, 'job_description'); end if;
    if new.required_skills is distinct from old.required_skills then changed := array_append(changed, 'required_skills'); end if;
    if new.job_url is distinct from old.job_url or new.company_website is distinct from old.company_website
       or new.company_logo_url is distinct from old.company_logo_url then changed := array_append(changed, 'links'); end if;
    if new.is_archived is distinct from old.is_archived then changed := array_append(changed, 'is_archived'); end if;
    if array_length(changed, 1) > 0 then
      perform public.log_activity(new.user_id, new.id, 'application_updated',
        jsonb_build_object('fields', to_jsonb(changed)));
    end if;
    return new;
  else
    perform public.log_activity(old.user_id, null, 'application_deleted',
      jsonb_build_object('application_id', old.id, 'company_name', old.company_name, 'position', old.position));
    return old;
  end if;
end;
$$;

create trigger applications_activity
  after insert or update or delete on applications
  for each row execute function public.trg_applications_activity();

create or replace function public.trg_contacts_activity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    perform public.log_activity(new.user_id, new.application_id, 'contact_added',
      jsonb_build_object('contact_id', new.id, 'name', new.name, 'role', new.role));
    return new;
  elsif tg_op = 'UPDATE' then
    perform public.log_activity(new.user_id, new.application_id, 'contact_updated',
      jsonb_build_object('contact_id', new.id, 'name', new.name));
    return new;
  else
    perform public.log_activity(old.user_id, old.application_id, 'contact_deleted',
      jsonb_build_object('name', old.name));
    return old;
  end if;
end;
$$;

create trigger contacts_activity
  after insert or update or delete on contacts
  for each row execute function public.trg_contacts_activity();

create or replace function public.trg_documents_activity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    perform public.log_activity(new.user_id, new.application_id, 'document_uploaded',
      jsonb_build_object('document_id', new.id, 'file_name', new.file_name, 'file_type', new.file_type));
    return new;
  else
    perform public.log_activity(old.user_id, old.application_id, 'document_deleted',
      jsonb_build_object('file_name', old.file_name, 'file_type', old.file_type));
    return old;
  end if;
end;
$$;

create trigger documents_activity
  after insert or delete on documents
  for each row execute function public.trg_documents_activity();

create or replace function public.trg_interviews_activity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    perform public.log_activity(new.user_id, new.application_id, 'interview_scheduled',
      jsonb_build_object('interview_id', new.id, 'interview_type', new.interview_type, 'interview_date', new.interview_date));
    return new;
  elsif tg_op = 'UPDATE' then
    if new.interview_date is distinct from old.interview_date then
      perform public.log_activity(new.user_id, new.application_id, 'interview_rescheduled',
        jsonb_build_object('interview_id', new.id, 'from', old.interview_date, 'to', new.interview_date));
    else
      perform public.log_activity(new.user_id, new.application_id, 'interview_updated',
        jsonb_build_object('interview_id', new.id, 'interview_type', new.interview_type));
    end if;
    return new;
  else
    perform public.log_activity(old.user_id, old.application_id, 'interview_deleted',
      jsonb_build_object('interview_type', old.interview_type, 'interview_date', old.interview_date));
    return old;
  end if;
end;
$$;

create trigger interviews_activity
  after insert or update or delete on interviews
  for each row execute function public.trg_interviews_activity();

create or replace function public.trg_reminders_activity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.log_activity(new.user_id, new.application_id, 'reminder_created',
    jsonb_build_object('reminder_id', new.id, 'reminder_type', new.reminder_type, 'reminder_date', new.reminder_date));
  return new;
end;
$$;

create trigger reminders_activity
  after insert on reminders
  for each row execute function public.trg_reminders_activity();

-- ---------------------------------------------------------------------
-- Interview reminder: automatically 1 day before every future interview,
-- moved when the interview is rescheduled.
-- ---------------------------------------------------------------------
create or replace function public.trg_interview_reminder()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company text;
begin
  select company_name into v_company from public.applications where id = new.application_id;

  if tg_op = 'INSERT' then
    if new.interview_date > now() then
      insert into public.reminders (user_id, application_id, interview_id, reminder_type, reminder_date, message)
      values (
        new.user_id, new.application_id, new.id, 'interview',
        greatest(new.interview_date - interval '1 day', now()),
        format('%s interview with %s on %s', initcap(new.interview_type::text), coalesce(v_company, 'company'),
               to_char(new.interview_date at time zone coalesce(new.timezone, 'UTC'), 'Mon DD, YYYY HH24:MI'))
      );
    end if;
  elsif new.interview_date is distinct from old.interview_date then
    update public.reminders
       set reminder_date = greatest(new.interview_date - interval '1 day', now()),
           is_sent = false,
           message = format('%s interview with %s on %s', initcap(new.interview_type::text), coalesce(v_company, 'company'),
                            to_char(new.interview_date at time zone coalesce(new.timezone, 'UTC'), 'Mon DD, YYYY HH24:MI'))
     where interview_id = new.id and reminder_type = 'interview';

    if not found and new.interview_date > now() then
      insert into public.reminders (user_id, application_id, interview_id, reminder_type, reminder_date, message)
      values (
        new.user_id, new.application_id, new.id, 'interview',
        greatest(new.interview_date - interval '1 day', now()),
        format('%s interview with %s', initcap(new.interview_type::text), coalesce(v_company, 'company'))
      );
    end if;
  end if;
  return new;
end;
$$;

create trigger interviews_reminder
  after insert or update of interview_date on interviews
  for each row execute function public.trg_interview_reminder();

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table profiles enable row level security;
alter table applications enable row level security;
alter table contacts enable row level security;
alter table documents enable row level security;
alter table interviews enable row level security;
alter table activity_log enable row level security;
alter table reminders enable row level security;
alter table notifications enable row level security;

-- profiles
create policy "profiles_select_own" on profiles for select to authenticated
  using (id = auth.uid());
create policy "profiles_insert_own" on profiles for insert to authenticated
  with check (id = auth.uid());
create policy "profiles_update_own" on profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles_delete_own" on profiles for delete to authenticated
  using (id = auth.uid());

-- applications
create policy "applications_select_own" on applications for select to authenticated
  using (user_id = auth.uid());
create policy "applications_insert_own" on applications for insert to authenticated
  with check (user_id = auth.uid());
create policy "applications_update_own" on applications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "applications_delete_own" on applications for delete to authenticated
  using (user_id = auth.uid());

-- contacts
create policy "contacts_select_own" on contacts for select to authenticated
  using (user_id = auth.uid());
create policy "contacts_insert_own" on contacts for insert to authenticated
  with check (user_id = auth.uid() and public.owns_application(application_id));
create policy "contacts_update_own" on contacts for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and public.owns_application(application_id));
create policy "contacts_delete_own" on contacts for delete to authenticated
  using (user_id = auth.uid());

-- documents
create policy "documents_select_own" on documents for select to authenticated
  using (user_id = auth.uid());
create policy "documents_insert_own" on documents for insert to authenticated
  with check (user_id = auth.uid() and public.owns_application(application_id));
create policy "documents_update_own" on documents for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and public.owns_application(application_id));
create policy "documents_delete_own" on documents for delete to authenticated
  using (user_id = auth.uid());

-- interviews
create policy "interviews_select_own" on interviews for select to authenticated
  using (user_id = auth.uid());
create policy "interviews_insert_own" on interviews for insert to authenticated
  with check (user_id = auth.uid() and public.owns_application(application_id));
create policy "interviews_update_own" on interviews for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and public.owns_application(application_id));
create policy "interviews_delete_own" on interviews for delete to authenticated
  using (user_id = auth.uid());

-- activity_log
create policy "activity_select_own" on activity_log for select to authenticated
  using (user_id = auth.uid());
create policy "activity_insert_own" on activity_log for insert to authenticated
  with check (user_id = auth.uid() and public.owns_application(application_id));
create policy "activity_update_own" on activity_log for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and public.owns_application(application_id));
create policy "activity_delete_own" on activity_log for delete to authenticated
  using (user_id = auth.uid());

-- reminders
create policy "reminders_select_own" on reminders for select to authenticated
  using (user_id = auth.uid());
create policy "reminders_insert_own" on reminders for insert to authenticated
  with check (user_id = auth.uid() and public.owns_application(application_id));
create policy "reminders_update_own" on reminders for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and public.owns_application(application_id));
create policy "reminders_delete_own" on reminders for delete to authenticated
  using (user_id = auth.uid());

-- notifications
create policy "notifications_select_own" on notifications for select to authenticated
  using (user_id = auth.uid());
create policy "notifications_insert_own" on notifications for insert to authenticated
  with check (user_id = auth.uid() and public.owns_application(application_id));
create policy "notifications_update_own" on notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "notifications_delete_own" on notifications for delete to authenticated
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------
-- Storage: private "documents" bucket
-- Path format: {user_id}/{application_id}/{timestamp}-{filename}
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'documents',
  'documents',
  false,
  5242880,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/png',
    'image/jpeg',
    'image/jpg'
  ]
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "documents_storage_select_own" on storage.objects for select to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "documents_storage_insert_own" on storage.objects for insert to authenticated
  with check (bucket_id = 'documents' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "documents_storage_update_own" on storage.objects for update to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'documents' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "documents_storage_delete_own" on storage.objects for delete to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------------------------------------------------------------------
-- Explicit API grants
-- Works even when "Grant API access to new tables automatically" was
-- unchecked at project creation. RLS above still restricts every row.
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;

grant select, insert, update, delete on
  public.profiles, public.applications, public.contacts, public.documents,
  public.interviews, public.activity_log, public.reminders, public.notifications
  to authenticated;

grant all on
  public.profiles, public.applications, public.contacts, public.documents,
  public.interviews, public.activity_log, public.reminders, public.notifications
  to service_role;

-- Internal helper: only callable from triggers, never via /rest/v1/rpc
revoke execute on function public.log_activity(uuid, uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.owns_application(uuid) to authenticated, service_role;

-- ---------------------------------------------------------------------
-- Realtime
-- ---------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.applications;
    alter publication supabase_realtime add table public.notifications;
    alter publication supabase_realtime add table public.reminders;
  end if;
end;
$$;
