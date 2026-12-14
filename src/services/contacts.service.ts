import { supabase } from '@/lib/supabase';
import { toAppError } from '@/lib/errors';
import { contactSchema, type ContactInput } from '@/lib/validators';
import type { Contact } from '@/types';
import { requireUserId, unwrap } from './_helpers';

export const contactsService = {
  async list(applicationId: string): Promise<Contact[]> {
    return unwrap(
      await supabase.from('contacts').select('*').eq('application_id', applicationId).order('created_at'),
      'Could not load contacts',
    );
  },

  async create(applicationId: string, input: ContactInput): Promise<Contact> {
    const uid = await requireUserId();
    const parsed = contactSchema.parse(input);
    return unwrap(
      await supabase
        .from('contacts')
        .insert({ ...parsed, user_id: uid, application_id: applicationId })
        .select('*')
        .single(),
      'Could not add contact',
    );
  },

  async update(id: string, input: ContactInput): Promise<Contact> {
    const parsed = contactSchema.parse(input);
    return unwrap(await supabase.from('contacts').update(parsed).eq('id', id).select('*').single(), 'Could not update contact');
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('contacts').delete().eq('id', id);
    if (error) throw toAppError(error, 'Could not delete contact');
  },
};
