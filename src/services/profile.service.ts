import { supabase } from '@/lib/supabase';
import { toAppError } from '@/lib/errors';
import { preferencesSchema, profileSchema, type PreferencesInput, type ProfileInput } from '@/lib/validators';
import type { ProfileRow } from '@/types';
import { requireUserId, unwrap } from './_helpers';

export const profileService = {
  async get(): Promise<ProfileRow> {
    const uid = await requireUserId();
    const res = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle();
    if (res.error) throw toAppError(res.error);
    if (res.data) return res.data;
    // Profile row is created by a DB trigger; create it lazily if missing (e.g. users created before the migration).
    const { data: userData } = await supabase.auth.getUser();
    const meta = userData.user?.user_metadata ?? {};
    return unwrap(
      await supabase
        .from('profiles')
        .insert({
          id: uid,
          email: userData.user?.email ?? null,
          full_name: (meta.full_name as string) ?? (meta.name as string) ?? null,
          avatar_url: (meta.avatar_url as string) ?? null,
        })
        .select('*')
        .single(),
    );
  },

  async update(input: ProfileInput): Promise<ProfileRow> {
    const uid = await requireUserId();
    const parsed = profileSchema.parse(input);
    const { email, ...rest } = parsed;

    // Changing the login email goes through Supabase Auth (sends a confirmation email)
    const { data: userData } = await supabase.auth.getUser();
    if (email && userData.user?.email && email !== userData.user.email) {
      const { error } = await supabase.auth.updateUser({ email });
      if (error) throw toAppError(error);
    }

    return unwrap(
      await supabase
        .from('profiles')
        .update({
          full_name: rest.full_name ?? null,
          phone: rest.phone ?? null,
          current_position: rest.current_position ?? null,
          linkedin_url: rest.linkedin_url ?? null,
          github_url: rest.github_url ?? null,
          portfolio_url: rest.portfolio_url ?? null,
          avatar_url: rest.avatar_url ?? null,
        })
        .eq('id', uid)
        .select('*')
        .single(),
    );
  },

  async updatePreferences(input: Partial<PreferencesInput>): Promise<ProfileRow> {
    const uid = await requireUserId();
    const parsed = preferencesSchema.partial().parse(input);
    return unwrap(await supabase.from('profiles').update(parsed).eq('id', uid).select('*').single());
  },

  /** Collects every row the user owns into a single JSON-serializable object. */
  async exportAllData() {
    const uid = await requireUserId();
    const [profile, applications, contacts, documents, interviews, reminders, activity, notifications] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', uid).maybeSingle(),
      supabase.from('applications').select('*').order('created_at'),
      supabase.from('contacts').select('*').order('created_at'),
      supabase.from('documents').select('*').order('uploaded_at'),
      supabase.from('interviews').select('*').order('interview_date'),
      supabase.from('reminders').select('*').order('reminder_date'),
      supabase.from('activity_log').select('*').order('created_at'),
      supabase.from('notifications').select('*').order('created_at'),
    ]);
    const all = { profile, applications, contacts, documents, interviews, reminders, activity, notifications };
    for (const res of Object.values(all)) if (res.error) throw toAppError(res.error);

    return {
      exported_at: new Date().toISOString(),
      format_version: 1,
      profile: profile.data,
      applications: applications.data ?? [],
      contacts: contacts.data ?? [],
      documents_metadata: documents.data ?? [],
      interviews: interviews.data ?? [],
      reminders: reminders.data ?? [],
      activity_logs: activity.data ?? [],
      notifications: notifications.data ?? [],
    };
  },
};
