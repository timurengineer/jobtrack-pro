import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { QUERY_KEYS } from '@/lib/constants';
import { useAuthStore } from '@/store/authStore';
import type { NotificationRow } from '@/types';

/**
 * Subscribes to realtime changes for the signed-in user's applications,
 * notifications and reminders. RLS ensures only the user's rows are delivered.
 */
export function useRealtime() {
  const userId = useAuthStore((s) => s.user?.id);
  const qc = useQueryClient();

  useEffect(() => {
    if (!userId) return;
    const filter = `user_id=eq.${userId}`;
    const channel = supabase
      .channel(`user-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'applications', filter }, (payload) => {
        qc.invalidateQueries({ queryKey: QUERY_KEYS.applications });
        const id = (payload.new as { id?: string })?.id ?? (payload.old as { id?: string })?.id;
        if (id) qc.invalidateQueries({ queryKey: QUERY_KEYS.application(id) });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter }, (payload) => {
        qc.invalidateQueries({ queryKey: QUERY_KEYS.notifications });
        if (payload.eventType === 'INSERT') {
          const n = payload.new as NotificationRow;
          toast(n.title, { description: n.message });
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reminders', filter }, () => {
        qc.invalidateQueries({ queryKey: ['reminders'] });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, qc]);
}
