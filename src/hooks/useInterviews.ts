import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { interviewsService } from '@/services/interviews.service';
import { QUERY_KEYS } from '@/lib/constants';
import { errorMessage } from '@/lib/errors';
import type { InterviewInput } from '@/lib/validators';
import type { Interview, InterviewWithApplication } from '@/types';

export function useAllInterviews() {
  return useQuery({ queryKey: QUERY_KEYS.interviews(), queryFn: () => interviewsService.listAll() });
}

export function useInterviews(applicationId: string) {
  return useQuery({ queryKey: QUERY_KEYS.interviews(applicationId), queryFn: () => interviewsService.list(applicationId) });
}

function settle(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: ['interviews'] });
  qc.invalidateQueries({ queryKey: ['reminders'] });
  qc.invalidateQueries({ queryKey: ['activity'] });
}

export function useInterviewMutations(applicationId: string) {
  const qc = useQueryClient();
  const key = QUERY_KEYS.interviews(applicationId);

  const create = useMutation({
    mutationFn: (input: InterviewInput) => interviewsService.create(applicationId, input),
    onSuccess: () => toast.success('Interview scheduled'),
    onError: (err) => toast.error(errorMessage(err)),
    onSettled: () => settle(qc),
  });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: InterviewInput }) => interviewsService.update(id, input),
    onSuccess: () => toast.success('Interview updated'),
    onError: (err) => toast.error(errorMessage(err)),
    onSettled: () => settle(qc),
  });

  const remove = useMutation({
    mutationFn: (id: string) => interviewsService.remove(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: key });
      const previous = qc.getQueryData<Interview[]>(key);
      qc.setQueryData<Interview[]>(key, (old) => old?.filter((i) => i.id !== id));
      return { previous };
    },
    onError: (err, _v, ctx) => {
      if (ctx?.previous) qc.setQueryData(key, ctx.previous);
      toast.error(errorMessage(err));
    },
    onSuccess: () => toast.success('Interview deleted'),
    onSettled: () => settle(qc),
  });

  return { create, update, remove };
}

/** Used by the calendar: optimistic drag-to-reschedule. */
export function useRescheduleInterview() {
  const qc = useQueryClient();
  const key = QUERY_KEYS.interviews();
  return useMutation({
    mutationFn: ({ id, date }: { id: string; date: Date }) => interviewsService.reschedule(id, date),
    onMutate: async ({ id, date }) => {
      await qc.cancelQueries({ queryKey: key });
      const previous = qc.getQueryData<InterviewWithApplication[]>(key);
      qc.setQueryData<InterviewWithApplication[]>(key, (old) =>
        old?.map((i) => (i.id === id ? { ...i, interview_date: date.toISOString() } : i)),
      );
      return { previous };
    },
    onError: (err, _v, ctx) => {
      if (ctx?.previous) qc.setQueryData(key, ctx.previous);
      toast.error(errorMessage(err));
    },
    onSuccess: () => toast.success('Interview rescheduled'),
    onSettled: () => settle(qc),
  });
}
