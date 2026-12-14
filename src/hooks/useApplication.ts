import { useQuery, useQueryClient } from '@tanstack/react-query';
import { applicationsService } from '@/services/applications.service';
import { QUERY_KEYS } from '@/lib/constants';
import type { Application } from '@/types';

export function useApplication(id: string | undefined) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: QUERY_KEYS.application(id ?? ''),
    queryFn: () => applicationsService.get(id!),
    enabled: Boolean(id),
    initialData: () => qc.getQueryData<Application[]>(QUERY_KEYS.applications)?.find((a) => a.id === id),
    initialDataUpdatedAt: () => qc.getQueryState(QUERY_KEYS.applications)?.dataUpdatedAt,
  });
}

export { useCreateApplication, useUpdateApplication, useDeleteApplication } from './useApplications';
