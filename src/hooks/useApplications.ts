import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { applicationsService, statusPatch } from '@/services/applications.service';
import { QUERY_KEYS, STATUS_META } from '@/lib/constants';
import { errorMessage } from '@/lib/errors';
import type { ApplicationCreateInput, ApplicationUpdateInput, quickContactsSchema } from '@/lib/validators';
import type { Application, ApplicationStatus } from '@/types';
import type { z } from 'zod';

const KEY = QUERY_KEYS.applications;

export function useApplications() {
  return useQuery({ queryKey: KEY, queryFn: () => applicationsService.list() });
}

function invalidateRelated(qc: ReturnType<typeof useQueryClient>, id?: string) {
  qc.invalidateQueries({ queryKey: KEY });
  qc.invalidateQueries({ queryKey: ['activity'] });
  if (id) qc.invalidateQueries({ queryKey: QUERY_KEYS.contacts(id) });
}

export function useCreateApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { input: ApplicationCreateInput; quick?: z.input<typeof quickContactsSchema> }) =>
      applicationsService.create(vars.input, vars.quick),
    onSuccess: (app) => {
      qc.setQueryData<Application[]>(KEY, (old) => (old ? [app, ...old] : [app]));
      invalidateRelated(qc, app.id);
      toast.success(`${app.company_name} added`);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}

export function useUpdateApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: string; patch: ApplicationUpdateInput; silent?: boolean }) =>
      applicationsService.update(vars.id, vars.patch),
    onMutate: async ({ id, patch }) => {
      await qc.cancelQueries({ queryKey: KEY });
      const previous = qc.getQueryData<Application[]>(KEY);
      const previousOne = qc.getQueryData<Application>(QUERY_KEYS.application(id));
      qc.setQueryData<Application[]>(KEY, (old) => old?.map((a) => (a.id === id ? ({ ...a, ...patch } as Application) : a)));
      if (previousOne) qc.setQueryData(QUERY_KEYS.application(id), { ...previousOne, ...patch });
      return { previous, previousOne };
    },
    onError: (err, { id }, ctx) => {
      if (ctx?.previous) qc.setQueryData(KEY, ctx.previous);
      if (ctx?.previousOne) qc.setQueryData(QUERY_KEYS.application(id), ctx.previousOne);
      toast.error(errorMessage(err));
    },
    onSuccess: (app, { silent }) => {
      qc.setQueryData(QUERY_KEYS.application(app.id), app);
      if (!silent) toast.success('Application updated');
    },
    onSettled: (_d, _e, { id }) => invalidateRelated(qc, id),
  });
}

/** Optimistic status change used by Kanban drag & drop and quick actions. */
export function useUpdateApplicationStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { app: Application; status: ApplicationStatus }) => applicationsService.updateStatus(vars.app, vars.status),
    onMutate: async ({ app, status }) => {
      await qc.cancelQueries({ queryKey: KEY });
      const previous = qc.getQueryData<Application[]>(KEY);
      const patch = statusPatch(app, status);
      qc.setQueryData<Application[]>(KEY, (old) =>
        old?.map((a) => (a.id === app.id ? ({ ...a, ...patch, updated_at: new Date().toISOString() } as Application) : a)),
      );
      return { previous };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(KEY, ctx.previous);
      toast.error(`Status change failed: ${errorMessage(err)}`);
    },
    onSuccess: (app) => {
      qc.setQueryData(QUERY_KEYS.application(app.id), app);
      toast.success(`${app.company_name} moved to ${STATUS_META[app.status].label}`);
    },
    onSettled: () => invalidateRelated(qc),
  });
}

export function useBulkUpdateStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { apps: Application[]; status: ApplicationStatus }) =>
      applicationsService.bulkUpdateStatus(vars.apps, vars.status),
    onMutate: async ({ apps, status }) => {
      await qc.cancelQueries({ queryKey: KEY });
      const previous = qc.getQueryData<Application[]>(KEY);
      const ids = new Set(apps.map((a) => a.id));
      qc.setQueryData<Application[]>(KEY, (old) =>
        old?.map((a) => (ids.has(a.id) ? ({ ...a, ...statusPatch(a, status) } as Application) : a)),
      );
      return { previous };
    },
    onError: (err, _v, ctx) => {
      if (ctx?.previous) qc.setQueryData(KEY, ctx.previous);
      toast.error(errorMessage(err));
    },
    onSuccess: (_d, { apps, status }) => toast.success(`${apps.length} application(s) moved to ${STATUS_META[status].label}`),
    onSettled: () => invalidateRelated(qc),
  });
}

export function useDeleteApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => applicationsService.bulkRemove(ids),
    onMutate: async (ids) => {
      await qc.cancelQueries({ queryKey: KEY });
      const previous = qc.getQueryData<Application[]>(KEY);
      qc.setQueryData<Application[]>(KEY, (old) => old?.filter((a) => !ids.includes(a.id)));
      return { previous };
    },
    onError: (err, _ids, ctx) => {
      if (ctx?.previous) qc.setQueryData(KEY, ctx.previous);
      toast.error(errorMessage(err));
    },
    onSuccess: (_d, ids) => {
      ids.forEach((id) => qc.removeQueries({ queryKey: QUERY_KEYS.application(id) }));
      toast.success(ids.length === 1 ? 'Application deleted' : `${ids.length} applications deleted`);
    },
    onSettled: () => invalidateRelated(qc),
  });
}

export function useActivity(applicationId?: string, limit = 50) {
  return useQuery({
    queryKey: [...QUERY_KEYS.activity(applicationId), limit],
    queryFn: () => applicationsService.activity(applicationId, limit),
  });
}
