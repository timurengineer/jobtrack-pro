import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { contactsService } from '@/services/contacts.service';
import { QUERY_KEYS } from '@/lib/constants';
import { errorMessage } from '@/lib/errors';
import type { ContactInput } from '@/lib/validators';
import type { Contact } from '@/types';

export function useContacts(applicationId: string) {
  return useQuery({ queryKey: QUERY_KEYS.contacts(applicationId), queryFn: () => contactsService.list(applicationId) });
}

export function useContactMutations(applicationId: string) {
  const qc = useQueryClient();
  const key = QUERY_KEYS.contacts(applicationId);
  const settle = () => {
    qc.invalidateQueries({ queryKey: key });
    qc.invalidateQueries({ queryKey: ['activity'] });
  };

  const create = useMutation({
    mutationFn: (input: ContactInput) => contactsService.create(applicationId, input),
    onSuccess: (c) => {
      qc.setQueryData<Contact[]>(key, (old) => [...(old ?? []), c]);
      toast.success('Contact added');
    },
    onError: (err) => toast.error(errorMessage(err)),
    onSettled: settle,
  });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: ContactInput }) => contactsService.update(id, input),
    onMutate: async ({ id, input }) => {
      await qc.cancelQueries({ queryKey: key });
      const previous = qc.getQueryData<Contact[]>(key);
      qc.setQueryData<Contact[]>(key, (old) => old?.map((c) => (c.id === id ? ({ ...c, ...input } as Contact) : c)));
      return { previous };
    },
    onError: (err, _v, ctx) => {
      if (ctx?.previous) qc.setQueryData(key, ctx.previous);
      toast.error(errorMessage(err));
    },
    onSuccess: () => toast.success('Contact updated'),
    onSettled: settle,
  });

  const remove = useMutation({
    mutationFn: (id: string) => contactsService.remove(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: key });
      const previous = qc.getQueryData<Contact[]>(key);
      qc.setQueryData<Contact[]>(key, (old) => old?.filter((c) => c.id !== id));
      return { previous };
    },
    onError: (err, _v, ctx) => {
      if (ctx?.previous) qc.setQueryData(key, ctx.previous);
      toast.error(errorMessage(err));
    },
    onSuccess: () => toast.success('Contact deleted'),
    onSettled: settle,
  });

  return { create, update, remove };
}
