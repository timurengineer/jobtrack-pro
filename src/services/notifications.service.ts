import { supabase } from '@/lib/supabase';
import { toAppError } from '@/lib/errors';
import type { NotificationRow } from '@/types';
import { requireUserId, unwrap } from './_helpers';

export const notificationsService = {
  async list(limit = 50): Promise<NotificationRow[]> {
    return unwrap(
      await supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(limit),
      'Could not load notifications',
    );
  },

  async markRead(id: string): Promise<void> {
    const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    if (error) throw toAppError(error);
  },

  async markAllRead(): Promise<void> {
    const uid = await requireUserId();
    const { error } = await supabase.from('notifications').update({ is_read: true }).eq('user_id', uid).eq('is_read', false);
    if (error) throw toAppError(error);
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('notifications').delete().eq('id', id);
    if (error) throw toAppError(error);
  },

  async clearAll(): Promise<void> {
    const uid = await requireUserId();
    const { error } = await supabase.from('notifications').delete().eq('user_id', uid);
    if (error) throw toAppError(error);
  },
};
