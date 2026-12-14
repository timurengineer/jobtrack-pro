-- =====================================================================
-- JobTrack Pro — seed data
-- 1. Register a user in the app (or Supabase Auth dashboard) first.
-- 2. If the project has exactly one user, just run this file.
--    Otherwise set seed_email below to the user's email.
-- 3. Run this file in the Supabase SQL editor (or `psql`).
-- Re-running adds another copy of the sample data.
-- =====================================================================

do $$
declare
  seed_email text := null;   -- e.g. 'you@example.com'; null = the only user in the project
  uid uuid;
  a_stripe uuid; a_vercel uuid; a_linear uuid; a_figma uuid;
  a_notion uuid; a_spotify uuid; a_github uuid; a_airbnb uuid;
  i_vercel uuid; i_linear uuid;
begin
  if seed_email is null then
    if (select count(*) from auth.users) <> 1 then
      raise exception 'Found % users. Set seed_email at the top of seed.sql to choose one.', (select count(*) from auth.users);
    end if;
    select id, email into uid, seed_email from auth.users limit 1;
  else
    select id into uid from auth.users where email = seed_email;
  end if;
  if uid is null then
    raise exception 'No auth user with email %. Sign up first, then edit seed_email in seed.sql.', seed_email;
  end if;

  -- Applications --------------------------------------------------------
  insert into applications (user_id, company_name, company_website, position, job_url, location, location_type,
    salary_min, salary_max, salary_currency, salary_period, job_type, status, priority, applied_date, job_deadline,
    expected_response_date, required_skills, job_description, notes, created_at)
  values (uid, 'Stripe', 'https://stripe.com', 'Senior Frontend Engineer', 'https://stripe.com/jobs', 'San Francisco, CA', 'hybrid',
    170000, 210000, 'USD', 'yearly', 'full_time', 'technical_interview', 'high', current_date - 20, null,
    current_date + 5, array['React','TypeScript','GraphQL'], '<p>Build payment UIs used by millions.</p>',
    '<p>Referral from Alex. Focus on accessibility in the take-home.</p>', now() - interval '22 days')
  returning id into a_stripe;

  insert into applications (user_id, company_name, company_website, position, location, location_type,
    salary_min, salary_max, job_type, status, priority, applied_date, expected_response_date, required_skills, created_at)
  values (uid, 'Vercel', 'https://vercel.com', 'Software Engineer, Next.js', 'Remote', 'remote',
    150000, 190000, 'full_time', 'final_interview', 'high', current_date - 30, current_date + 3,
    array['Next.js','React','Node.js'], now() - interval '31 days')
  returning id into a_vercel;

  insert into applications (user_id, company_name, company_website, position, location, location_type,
    salary_min, salary_max, job_type, status, priority, applied_date, required_skills, created_at)
  values (uid, 'Linear', 'https://linear.app', 'Product Engineer', 'Remote (EU)', 'remote',
    140000, 175000, 'full_time', 'phone_screen', 'medium', current_date - 10,
    array['TypeScript','React','PostgreSQL'], now() - interval '11 days')
  returning id into a_linear;

  insert into applications (user_id, company_name, company_website, position, location, location_type,
    salary_min, salary_max, job_type, status, priority, applied_date, required_skills, created_at)
  values (uid, 'Figma', 'https://figma.com', 'Frontend Engineer, Editor', 'New York, NY', 'onsite',
    160000, 200000, 'full_time', 'applied', 'medium', current_date - 18,
    array['WebGL','TypeScript','C++'], now() - interval '18 days')
  returning id into a_figma;

  insert into applications (user_id, company_name, company_website, position, location, location_type,
    job_type, status, priority, job_deadline, required_skills, created_at)
  values (uid, 'Notion', 'https://notion.so', 'Full-stack Engineer', 'San Francisco, CA', 'hybrid',
    'full_time', 'wishlist', 'high', current_date + 7, array['React','Kotlin'], now() - interval '3 days')
  returning id into a_notion;

  insert into applications (user_id, company_name, company_website, position, location, location_type,
    salary_min, salary_max, salary_currency, job_type, status, priority, applied_date, required_skills, created_at)
  values (uid, 'Spotify', 'https://spotify.com', 'Web Engineer', 'Stockholm, Sweden', 'hybrid',
    65000, 80000, 'EUR', 'full_time', 'rejected', 'low', current_date - 45,
    array['React','Redux'], now() - interval '46 days')
  returning id into a_spotify;

  insert into applications (user_id, company_name, company_website, position, location, location_type,
    salary_min, salary_max, job_type, status, priority, applied_date, required_skills, created_at)
  values (uid, 'GitHub', 'https://github.com', 'Senior Software Engineer', 'Remote', 'remote',
    180000, 220000, 'full_time', 'offer', 'high', current_date - 40,
    array['Ruby','React','Go'], now() - interval '41 days')
  returning id into a_github;

  insert into applications (user_id, company_name, company_website, position, location, location_type,
    salary_min, salary_max, salary_period, job_type, status, priority, applied_date, required_skills, created_at)
  values (uid, 'Airbnb', 'https://airbnb.com', 'Frontend Contractor', 'Remote', 'remote',
    90, 120, 'hourly', 'contract', 'applied', 'low', current_date - 3,
    array['React','Storybook'], now() - interval '3 days')
  returning id into a_airbnb;

  -- Contacts ------------------------------------------------------------
  insert into contacts (user_id, application_id, name, role, email, phone) values
    (uid, a_stripe, 'Jamie Chen', 'Recruiter', 'jamie.chen@example.com', '+1 415 555 0101'),
    (uid, a_stripe, 'Priya Patel', 'Hiring Manager', 'priya@example.com', null),
    (uid, a_vercel, 'Sam Rivera', 'Recruiter', 'sam@example.com', '+1 650 555 0144'),
    (uid, a_linear, 'Elena Novak', 'Engineering Manager', 'elena@example.com', null),
    (uid, a_github, 'Chris Moore', 'Recruiter', 'chris@example.com', '+1 206 555 0199');

  -- Interviews (future ones automatically create a reminder via trigger)
  insert into interviews (user_id, application_id, interview_type, interview_date, duration, timezone,
    interviewer_names, meeting_url, preparation_notes)
  values (uid, a_vercel, 'final', date_trunc('hour', now()) + interval '2 days 10 hours', 90, 'UTC',
    array['Guillermo R.','Lee R.'], 'https://meet.google.com/abc-defg-hij', 'Review system design notes and Next.js internals.')
  returning id into i_vercel;

  insert into interviews (user_id, application_id, interview_type, interview_date, duration, interviewer_names, meeting_url)
  values (uid, a_linear, 'phone', date_trunc('hour', now()) + interval '4 days 15 hours', 30,
    array['Elena Novak'], 'https://zoom.us/j/123456789')
  returning id into i_linear;

  insert into interviews (user_id, application_id, interview_type, interview_date, duration, interviewer_names, location, feedback)
  values (uid, a_stripe, 'technical', now() - interval '5 days', 60, array['Priya Patel'], 'Stripe HQ',
    'Went well — pairing on a React form, positive signals.');

  -- Reminders -----------------------------------------------------------
  insert into reminders (user_id, application_id, reminder_type, reminder_date, message) values
    (uid, a_figma, 'follow_up', now() + interval '1 day', 'Follow up with Figma recruiter'),
    (uid, a_notion, 'deadline', (current_date + 6)::timestamptz + interval '9 hours', 'Notion application deadline tomorrow'),
    (uid, a_stripe, 'custom', now() + interval '3 days', 'Send thank-you note to Priya');

  -- Notifications -------------------------------------------------------
  insert into notifications (user_id, application_id, type, title, message, is_read) values
    (uid, a_vercel, 'interview_reminder', 'Interview in 2 days', 'Final interview with Vercel is coming up.', false),
    (uid, a_figma, 'no_response_alert', 'No response from Figma', 'It has been 18 days since you applied. Consider following up.', false),
    (uid, null, 'daily_summary', 'Your daily summary', '2 upcoming interviews, 1 follow-up needed.', true),
    (uid, null, 'system', 'Welcome to JobTrack Pro', 'Start by adding your first application.', true);

  -- Extra historical activity (status transitions for analytics) --------
  insert into activity_log (user_id, application_id, action_type, action_data, created_at) values
    (uid, a_stripe, 'status_changed', '{"from":"applied","to":"phone_screen"}', now() - interval '14 days'),
    (uid, a_stripe, 'status_changed', '{"from":"phone_screen","to":"technical_interview"}', now() - interval '7 days'),
    (uid, a_vercel, 'status_changed', '{"from":"applied","to":"phone_screen"}', now() - interval '24 days'),
    (uid, a_vercel, 'status_changed', '{"from":"phone_screen","to":"final_interview"}', now() - interval '10 days'),
    (uid, a_linear, 'status_changed', '{"from":"applied","to":"phone_screen"}', now() - interval '4 days'),
    (uid, a_spotify, 'status_changed', '{"from":"applied","to":"rejected"}', now() - interval '33 days'),
    (uid, a_github, 'status_changed', '{"from":"applied","to":"phone_screen"}', now() - interval '35 days'),
    (uid, a_github, 'status_changed', '{"from":"phone_screen","to":"offer"}', now() - interval '12 days');

  raise notice 'Seeded sample data for %', seed_email;
end;
$$;
