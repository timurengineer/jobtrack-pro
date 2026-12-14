// Supabase Edge Function: daily-summary
// Run once a day. For every user builds a summary of:
//   - upcoming interviews (next 7 days)
//   - follow-ups needed (reminders due in the next 24h)
//   - no-response alerts (status = applied, applied_date older than 14 days)
//   - applications updated today
// Creates a "daily_summary" notification, one "no_response_alert" per stale application
// (at most once every `reminder_frequency` days), and optionally emails the summary.
import { adminClient, isAuthorizedCron } from '../_shared/supabaseAdmin.ts';
import { corsHeaders, json } from '../_shared/cors.ts';
import { escapeHtml, layout, sendEmail } from '../_shared/email.ts';

const DAY = 24 * 60 * 60 * 1000;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (!isAuthorizedCron(req)) return json({ error: 'Unauthorized' }, 401);

  const supabase = adminClient();
  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setUTCHours(0, 0, 0, 0);
  const in7Days = new Date(now.getTime() + 7 * DAY).toISOString();
  const in24h = new Date(now.getTime() + DAY).toISOString();
  const staleDate = new Date(now.getTime() - 14 * DAY).toISOString().slice(0, 10);

  const { data: profiles, error } = await supabase
    .from('profiles')
    .select('id,email,full_name,email_notifications,reminder_frequency');
  if (error) return json({ error: error.message }, 500);

  let summaries = 0;
  let alerts = 0;
  let emailed = 0;
  const emailErrors: string[] = [];

  for (const profile of profiles ?? []) {
    const uid = profile.id as string;

    const [interviewsRes, remindersRes, staleRes, updatedRes] = await Promise.all([
      supabase
        .from('interviews')
        .select('id,interview_date,interview_type,applications(company_name,position)')
        .eq('user_id', uid)
        .gte('interview_date', now.toISOString())
        .lte('interview_date', in7Days)
        .order('interview_date'),
      supabase
        .from('reminders')
        .select('id,message,reminder_date')
        .eq('user_id', uid)
        .eq('is_sent', false)
        .lte('reminder_date', in24h),
      supabase
        .from('applications')
        .select('id,company_name,position,applied_date')
        .eq('user_id', uid)
        .eq('status', 'applied')
        .eq('is_archived', false)
        .lte('applied_date', staleDate),
      supabase
        .from('applications')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', uid)
        .gte('updated_at', startOfToday.toISOString()),
    ]);

    const interviews = interviewsRes.data ?? [];
    const followUps = remindersRes.data ?? [];
    const stale = staleRes.data ?? [];
    const updatedToday = updatedRes.count ?? 0;

    // No-response alerts, throttled by reminder_frequency (days)
    const frequency = Math.max(1, Number(profile.reminder_frequency ?? 3));
    const since = new Date(now.getTime() - frequency * DAY).toISOString();
    for (const app of stale) {
      const { count } = await supabase
        .from('notifications')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', uid)
        .eq('application_id', app.id)
        .eq('type', 'no_response_alert')
        .gte('created_at', since);
      if ((count ?? 0) > 0) continue;
      const days = Math.floor((now.getTime() - new Date(app.applied_date as string).getTime()) / DAY);
      await supabase.from('notifications').insert({
        user_id: uid,
        application_id: app.id,
        type: 'no_response_alert',
        title: `No response from ${app.company_name}`,
        message: `It has been ${days} days since you applied for ${app.position}. Consider following up.`,
      });
      alerts++;
    }

    if (interviews.length + followUps.length + stale.length + updatedToday === 0) continue;

    const message = [
      `${interviews.length} upcoming interview(s)`,
      `${followUps.length} follow-up(s) needed`,
      `${stale.length} application(s) without response for 14+ days`,
      `${updatedToday} application(s) updated today`,
    ].join(' · ');

    await supabase.from('notifications').insert({
      user_id: uid,
      type: 'daily_summary',
      title: 'Your daily summary',
      message,
    });
    summaries++;

    if (profile.email_notifications && profile.email) {
      const list = (items: string[]) =>
        items.length ? `<ul>${items.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>` : '<p style="color:#6B7280">None</p>';
      const html = layout(
        'Your daily job search summary',
        `<h3>Upcoming interviews</h3>${list(
          interviews.map((i) => {
            // deno-lint-ignore no-explicit-any
            const app = (i as any).applications;
            return `${app?.company_name ?? ''} — ${app?.position ?? ''} (${i.interview_type}) on ${new Date(i.interview_date as string).toUTCString()}`;
          }),
        )}
        <h3>Follow-ups needed</h3>${list(followUps.map((r) => r.message as string))}
        <h3>No response for 14+ days</h3>${list(stale.map((a) => `${a.company_name} — ${a.position}`))}
        <p><strong>${updatedToday}</strong> application(s) updated today.</p>`,
      );
      const result = await sendEmail({ to: profile.email as string, subject: 'JobTrack Pro — daily summary', html, text: message });
      if (result.sent) emailed++;
      else if (result.error) emailErrors.push(result.error.slice(0, 300));
    }
  }

  return json({ users: profiles?.length ?? 0, summaries, alerts, emailed, emailErrors });
});
