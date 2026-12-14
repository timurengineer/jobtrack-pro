import { supabase } from '@/lib/supabase';
import { toAppError } from '@/lib/errors';
import { sanitizeHtml } from '@/lib/sanitize';
import { removeFiles } from '@/lib/storage';
import { todayISO } from '@/lib/utils';
import {
  applicationCreateSchema,
  applicationUpdateSchema,
  quickContactsSchema,
  type ApplicationCreateInput,
  type ApplicationUpdateInput,
} from '@/lib/validators';
import type { ActivityLog, Application, ApplicationStatus, TablesInsert, TablesUpdate } from '@/types';
import type { z } from 'zod';
import { requireUserId, unwrap } from './_helpers';

type QuickContacts = z.input<typeof quickContactsSchema>;

function cleanHtmlFields<T extends { job_description?: string | null; notes?: string | null }>(data: T): T {
  const out = { ...data };
  if ('job_description' in out) out.job_description = sanitizeHtml(out.job_description) || null;
  if ('notes' in out) out.notes = sanitizeHtml(out.notes) || null;
  return out;
}

/** When an application leaves "wishlist" it must have an applied date (DB constraint). */
export function statusPatch(app: Pick<Application, 'applied_date'>, status: ApplicationStatus): TablesUpdate<'applications'> {
  return status !== 'wishlist' && !app.applied_date ? { status, applied_date: todayISO() } : { status };
}

export const applicationsService = {
  async list(): Promise<Application[]> {
    const res = await supabase.from('applications').select('*').order('updated_at', { ascending: false });
    return unwrap(res, 'Could not load applications');
  },

  async get(id: string): Promise<Application> {
    const res = await supabase.from('applications').select('*').eq('id', id).maybeSingle();
    if (res.error) throw toAppError(res.error);
    if (!res.data) throw toAppError({ code: 'PGRST116', message: 'Application not found' });
    return res.data;
  },

  async create(input: ApplicationCreateInput, quick?: QuickContacts): Promise<Application> {
    const uid = await requireUserId();
    const parsed = cleanHtmlFields(applicationCreateSchema.parse(input));
    const row: TablesInsert<'applications'> = { ...parsed, user_id: uid };
    const app = unwrap(await supabase.from('applications').insert(row).select('*').single(), 'Could not create application');

    if (quick) {
      const q = quickContactsSchema.parse(quick);
      const contacts: TablesInsert<'contacts'>[] = [];
      if (q.recruiter_name) {
        contacts.push({
          user_id: uid,
          application_id: app.id,
          name: q.recruiter_name,
          role: 'Recruiter',
          email: q.recruiter_email ?? null,
          phone: q.recruiter_phone ?? null,
        });
      }
      if (q.hiring_manager_name) {
        contacts.push({ user_id: uid, application_id: app.id, name: q.hiring_manager_name, role: 'Hiring Manager' });
      }
      if (contacts.length) {
        const { error } = await supabase.from('contacts').insert(contacts);
        if (error) throw toAppError(error, 'Application saved, but contacts could not be added');
      }
    }
    return app;
  },

  async update(id: string, patch: ApplicationUpdateInput): Promise<Application> {
    const parsed = cleanHtmlFields(applicationUpdateSchema.parse(patch));
    return unwrap(
      await supabase.from('applications').update(parsed).eq('id', id).select('*').single(),
      'Could not update application',
    );
  },

  async updateStatus(app: Pick<Application, 'id' | 'applied_date'>, status: ApplicationStatus): Promise<Application> {
    return unwrap(
      await supabase.from('applications').update(statusPatch(app, status)).eq('id', app.id).select('*').single(),
      'Could not update status',
    );
  },

  async updateNotes(id: string, notes: string): Promise<Application> {
    return unwrap(
      await supabase
        .from('applications')
        .update({ notes: sanitizeHtml(notes) || null })
        .eq('id', id)
        .select('*')
        .single(),
    );
  },

  async updateDeadline(id: string, date: string | null): Promise<Application> {
    return unwrap(await supabase.from('applications').update({ job_deadline: date }).eq('id', id).select('*').single());
  },

  async updateExpectedResponse(id: string, date: string | null): Promise<Application> {
    return unwrap(
      await supabase.from('applications').update({ expected_response_date: date }).eq('id', id).select('*').single(),
    );
  },

  async bulkUpdateStatus(apps: Pick<Application, 'id' | 'applied_date'>[], status: ApplicationStatus): Promise<void> {
    const withDate = apps.filter((a) => status === 'wishlist' || a.applied_date).map((a) => a.id);
    const withoutDate = apps.filter((a) => status !== 'wishlist' && !a.applied_date).map((a) => a.id);
    const ops = [];
    if (withDate.length) ops.push(supabase.from('applications').update({ status }).in('id', withDate));
    if (withoutDate.length) {
      ops.push(supabase.from('applications').update({ status, applied_date: todayISO() }).in('id', withoutDate));
    }
    const results = await Promise.all(ops);
    for (const r of results) if (r.error) throw toAppError(r.error, 'Bulk update failed');
  },

  async remove(id: string): Promise<void> {
    await this.bulkRemove([id]);
  },

  /** Deletes applications and their files in storage (rows cascade in the DB). */
  async bulkRemove(ids: string[]): Promise<void> {
    if (!ids.length) return;
    const { data: docs, error: dErr } = await supabase.from('documents').select('storage_path').in('application_id', ids);
    if (dErr) throw toAppError(dErr);
    const { error } = await supabase.from('applications').delete().in('id', ids);
    if (error) throw toAppError(error, 'Could not delete');
    // Best effort file cleanup after rows are gone
    await removeFiles((docs ?? []).map((d) => d.storage_path)).catch(() => undefined);
  },

  async activity(applicationId?: string, limit = 50): Promise<ActivityLog[]> {
    let q = supabase.from('activity_log').select('*').order('created_at', { ascending: false }).limit(limit);
    if (applicationId) q = q.eq('application_id', applicationId);
    return unwrap(await q, 'Could not load activity');
  },

  async statusHistory(): Promise<ActivityLog[]> {
    return unwrap(
      await supabase.from('activity_log').select('*').eq('action_type', 'status_changed').order('created_at', { ascending: true }),
    );
  },
};
