import { supabase } from '@/lib/supabase';
import { toAppError } from '@/lib/errors';
import { sanitizeHtml } from '@/lib/sanitize';
import { interviewSchema, type InterviewInput } from '@/lib/validators';
import type { Interview, InterviewWithApplication } from '@/types';
import { requireUserId, unwrap } from './_helpers';

function toRow(input: InterviewInput) {
  const parsed = interviewSchema.parse(input);
  return {
    ...parsed,
    interview_date: new Date(parsed.interview_date).toISOString(),
    preparation_notes: sanitizeHtml(parsed.preparation_notes) || null,
    feedback: sanitizeHtml(parsed.feedback) || null,
  };
}

export const interviewsService = {
  async listAll(): Promise<InterviewWithApplication[]> {
    const res = await supabase
      .from('interviews')
      .select('*, applications(id, company_name, position)')
      .order('interview_date', { ascending: true });
    return unwrap(res, 'Could not load interviews') as unknown as InterviewWithApplication[];
  },

  async list(applicationId: string): Promise<Interview[]> {
    return unwrap(
      await supabase.from('interviews').select('*').eq('application_id', applicationId).order('interview_date', { ascending: false }),
      'Could not load interviews',
    );
  },

  async create(applicationId: string, input: InterviewInput): Promise<Interview> {
    const uid = await requireUserId();
    return unwrap(
      await supabase
        .from('interviews')
        .insert({ ...toRow(input), user_id: uid, application_id: applicationId })
        .select('*')
        .single(),
      'Could not schedule interview',
    );
  },

  async update(id: string, input: InterviewInput): Promise<Interview> {
    return unwrap(await supabase.from('interviews').update(toRow(input)).eq('id', id).select('*').single(), 'Could not update interview');
  },

  async reschedule(id: string, date: Date): Promise<Interview> {
    return unwrap(
      await supabase.from('interviews').update({ interview_date: date.toISOString() }).eq('id', id).select('*').single(),
      'Could not reschedule interview',
    );
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('interviews').delete().eq('id', id);
    if (error) throw toAppError(error, 'Could not delete interview');
  },
};
