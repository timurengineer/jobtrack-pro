import { supabase } from '@/lib/supabase';
import { toAppError } from '@/lib/errors';
import { reminderSchema, type ReminderInput } from '@/lib/validators';
import type { Reminder, ReminderWithApplication } from '@/types';
import { requireUserId, unwrap } from './_helpers';

export const remindersService = {
  async listAll(): Promise<ReminderWithApplication[]> {
    const res = await supabase
      .from('reminders')
      .select('*, applications(id, company_name, position)')
      .order('reminder_date', { ascending: true });
    return unwrap(res, 'Could not load reminders') as unknown as ReminderWithApplication[];
  },

  async list(applicationId: string): Promise<Reminder[]> {
    return unwrap(
      await supabase.from('reminders').select('*').eq('application_id', applicationId).order('reminder_date'),
      'Could not load reminders',
    );
  },

  async create(input: ReminderInput): Promise<Reminder> {
    const uid = await requireUserId();
    const parsed = reminderSchema.parse(input);
    return unwrap(
      await supabase
        .from('reminders')
        .insert({
          user_id: uid,
          application_id: parsed.application_id ?? null,
          reminder_type: parsed.reminder_type,
          reminder_date: new Date(parsed.reminder_date).toISOString(),
          message: parsed.message,
        })
        .select('*')
        .single(),
      'Could not create reminder',
    );
  },

  async update(id: string, input: ReminderInput): Promise<Reminder> {
    const parsed = reminderSchema.parse(input);
    return unwrap(
      await supabase
        .from('reminders')
        .update({
          reminder_type: parsed.reminder_type,
          reminder_date: new Date(parsed.reminder_date).toISOString(),
          message: parsed.message,
          is_sent: false,
        })
        .eq('id', id)
        .select('*')
        .single(),
      'Could not update reminder',
    );
  },

  async reschedule(id: string, date: Date): Promise<Reminder> {
    return unwrap(
      await supabase
        .from('reminders')
        .update({ reminder_date: date.toISOString(), is_sent: false })
        .eq('id', id)
        .select('*')
        .single(),
      'Could not reschedule reminder',
    );
  },

  async markDone(id: string): Promise<void> {
    const { error } = await supabase.from('reminders').update({ is_sent: true }).eq('id', id);
    if (error) throw toAppError(error);
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('reminders').delete().eq('id', id);
    if (error) throw toAppError(error, 'Could not delete reminder');
  },
};
