// Supabase Edge Function: send-reminders
// Run on a schedule (e.g. every 15 minutes). For each due, unsent reminder:
//   1. create an in-app notification
//   2. send an email if the user has email_notifications = true and a provider is configured
//   3. mark reminder is_sent = true and write a "reminder_sent" activity entry
import { adminClient, isAuthorizedCron } from '../_shared/supabaseAdmin.ts';
import { corsHeaders, json } from '../_shared/cors.ts';
import { escapeHtml, layout, sendEmail } from '../_shared/email.ts';

type Reminder = {
  id: string;
  user_id: string;
  application_id: string | null;
  interview_id: string | null;
  reminder_type: 'follow_up' | 'interview' | 'deadline' | 'custom';
  reminder_date: string;
  message: string;
};

const NOTIFICATION_TYPE: Record<Reminder['reminder_type'], string> = {
  interview: 'interview_reminder',
  follow_up: 'follow_up_reminder',
  deadline: 'follow_up_reminder',
  custom: 'system',
};

const TITLE: Record<Reminder['reminder_type'], string> = {
  interview: 'Upcoming interview',
  follow_up: 'Time to follow up',
  deadline: 'Deadline approaching',
  custom: 'Reminder',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (!isAuthorizedCron(req)) return json({ error: 'Unauthorized' }, 401);

  const supabase = adminClient();
  const nowIso = new Date().toISOString();

  const { data: reminders, error } = await supabase
    .from('reminders')
    .select('id,user_id,application_id,interview_id,reminder_type,reminder_date,message')
    .eq('is_sent', false)
    .lte('reminder_date', nowIso)
    .order('reminder_date', { ascending: true })
    .limit(500);

  if (error) return json({ error: error.message }, 500);
  const due = (reminders ?? []) as Reminder[];
  if (due.length === 0) return json({ processed: 0 });

  const userIds = [...new Set(due.map((r) => r.user_id))];
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id,email,full_name,email_notifications')
    .in('id', userIds);
  const profileById = new Map((profiles ?? []).map((p) => [p.id as string, p]));

  let emailed = 0;
  const failures: string[] = [];

  for (const r of due) {
    const title = TITLE[r.reminder_type];
    const { error: nErr } = await supabase.from('notifications').insert({
      user_id: r.user_id,
      application_id: r.application_id,
      type: NOTIFICATION_TYPE[r.reminder_type],
      title,
      message: r.message,
    });
    if (nErr) {
      failures.push(`${r.id}: ${nErr.message}`);
      continue;
    }

    const profile = profileById.get(r.user_id);
    if (profile?.email_notifications && profile.email) {
      const result = await sendEmail({
        to: profile.email,
        subject: `JobTrack Pro — ${title}`,
        html: layout(title, `<p>${escapeHtml(r.message)}</p>`),
        text: r.message,
      });
      if (result.sent) emailed++;
      else if (result.error) failures.push(`${r.id}: email ${result.error}`);
    }

    await supabase.from('reminders').update({ is_sent: true }).eq('id', r.id);

    if (r.application_id) {
      await supabase.from('activity_log').insert({
        user_id: r.user_id,
        application_id: r.application_id,
        action_type: 'reminder_sent',
        action_data: { reminder_id: r.id, reminder_type: r.reminder_type },
      });
    }
  }

  return json({ processed: due.length, emailed, failures });
});
