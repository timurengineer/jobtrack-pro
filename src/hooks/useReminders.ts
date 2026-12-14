import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { remindersService } from '@/services/reminders.service';
import { QUERY_KEYS } from '@/lib/constants';
import { errorMessage } from '@/lib/errors';
import type { ReminderInput } from '@/lib/validators';
import type { ReminderWithApplication } from '@/types';

export function useAllReminders() {
  return useQuery({ queryKey: QUERY_KEYS.reminders(), queryFn: () => remindersService.listAll() });
}

export function useReminders(applicationId: string) {
  return useQuery({ queryKey: QUERY_KEYS.reminders(applicationId), queryFn: () => remindersService.list(applicationId) });
}

export function useReminderMutations() {
  const qc = useQueryClient();
  const settle = () => {
    qc.invalidateQueries({ queryKey: ['reminders'] });
    qc.invalidateQueries({ queryKey: ['activity'] });
  };

  const create = useMutation({
    mutationFn: (input: ReminderInput) => remindersService.create(input),
    onSuccess: () => toast.success('Reminder created'),
    onError: (err) => toast.error(errorMessage(err)),
    onSettled: settle,
  });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: ReminderInput }) => remindersService.update(id, input),
    onSuccess: () => toast.success('Reminder updated'),
    onError: (err) => toast.error(errorMessage(err)),
    onSettled: settle,
  });

  const markDone = useMutation({
    mutationFn: (id: string) => remindersService.markDone(id),
    onSuccess: () => toast.success('Reminder marked as done'),
    onError: (err) => toast.error(errorMessage(err)),
    onSettled: settle,
  });

  const remove = useMutation({
    mutationFn: (id: string) => remindersService.remove(id),
    onSuccess: () => toast.success('Reminder deleted'),
    onError: (err) => toast.error(errorMessage(err)),
    onSettled: settle,
  });

  return { create, update, markDone, remove };
}

export function useRescheduleReminder() {
  const qc = useQueryClient();
  const key = QUERY_KEYS.reminders();
  return useMutation({
    mutationFn: ({ id, date }: { id: string; date: Date }) => remindersService.reschedule(id, date),
    onMutate: async ({ id, date }) => {
      await qc.cancelQueries({ queryKey: key });
      const previous = qc.getQueryData<ReminderWithApplication[]>(key);
      qc.setQueryData<ReminderWithApplication[]>(key, (old) =>
        old?.map((r) => (r.id === id ? { ...r, reminder_date: date.toISOString(), is_sent: false } : r)),
      );
      return { previous };
    },
    onError: (err, _v, ctx) => {
      if (ctx?.previous) qc.setQueryData(key, ctx.previous);
      toast.error(errorMessage(err));
    },
    onSuccess: () => toast.success('Reminder rescheduled'),
    onSettled: () => qc.invalidateQueries({ queryKey: ['reminders'] }),
  });
}
