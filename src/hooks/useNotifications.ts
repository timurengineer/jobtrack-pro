import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { notificationsService } from '@/services/notifications.service';
import { QUERY_KEYS } from '@/lib/constants';
import { errorMessage } from '@/lib/errors';
import { useAuthStore } from '@/store/authStore';
import type { NotificationRow } from '@/types';

const KEY = QUERY_KEYS.notifications;

export function useNotifications() {
  const userId = useAuthStore((s) => s.user?.id);
  const query = useQuery({
    queryKey: KEY,
    queryFn: () => notificationsService.list(),
    enabled: Boolean(userId),
    refetchInterval: 5 * 60_000, // fallback if realtime is unavailable
  });
  const unreadCount = (query.data ?? []).filter((n) => !n.is_read).length;
  return { ...query, unreadCount };
}

function optimistic(qc: ReturnType<typeof useQueryClient>, update: (old: NotificationRow[]) => NotificationRow[]) {
  const previous = qc.getQueryData<NotificationRow[]>(KEY);
  qc.setQueryData<NotificationRow[]>(KEY, (old) => update(old ?? []));
  return { previous };
}

export function useNotificationMutations() {
  const qc = useQueryClient();
  const rollback = (err: unknown, _v: unknown, ctx?: { previous?: NotificationRow[] }) => {
    if (ctx?.previous) qc.setQueryData(KEY, ctx.previous);
    toast.error(errorMessage(err));
  };
  const settle = () => qc.invalidateQueries({ queryKey: KEY });

  const markRead = useMutation({
    mutationFn: (id: string) => notificationsService.markRead(id),
    onMutate: (id) => optimistic(qc, (old) => old.map((n) => (n.id === id ? { ...n, is_read: true } : n))),
    onError: rollback,
    onSettled: settle,
  });

  const markAllRead = useMutation({
    mutationFn: () => notificationsService.markAllRead(),
    onMutate: () => optimistic(qc, (old) => old.map((n) => ({ ...n, is_read: true }))),
    onError: rollback,
    onSettled: settle,
  });

  const remove = useMutation({
    mutationFn: (id: string) => notificationsService.remove(id),
    onMutate: (id) => optimistic(qc, (old) => old.filter((n) => n.id !== id)),
    onError: rollback,
    onSettled: settle,
  });

  const clearAll = useMutation({
    mutationFn: () => notificationsService.clearAll(),
    onMutate: () => optimistic(qc, () => []),
    onError: rollback,
    onSuccess: () => toast.success('Notifications cleared'),
    onSettled: settle,
  });

  return { markRead, markAllRead, remove, clearAll };
}
