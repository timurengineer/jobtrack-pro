import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { profileService } from '@/services/profile.service';
import { QUERY_KEYS } from '@/lib/constants';
import { errorMessage } from '@/lib/errors';
import { useAuthStore } from '@/store/authStore';
import type { PreferencesInput, ProfileInput } from '@/lib/validators';
import type { ProfileRow } from '@/types';

export function useProfile() {
  const userId = useAuthStore((s) => s.user?.id);
  return useQuery({
    queryKey: QUERY_KEYS.profile(userId),
    queryFn: () => profileService.get(),
    enabled: Boolean(userId),
    staleTime: 5 * 60_000,
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id);
  return useMutation({
    mutationFn: (input: ProfileInput) => profileService.update(input),
    onSuccess: (profile) => {
      qc.setQueryData(QUERY_KEYS.profile(userId), profile);
      toast.success('Profile saved');
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}

export function useUpdatePreferences() {
  const qc = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id);
  const key = QUERY_KEYS.profile(userId);
  return useMutation({
    mutationFn: (input: Partial<PreferencesInput>) => profileService.updatePreferences(input),
    onMutate: async (input) => {
      await qc.cancelQueries({ queryKey: key });
      const previous = qc.getQueryData<ProfileRow>(key);
      if (previous) qc.setQueryData<ProfileRow>(key, { ...previous, ...input });
      return { previous };
    },
    onError: (err, _input, ctx) => {
      if (ctx?.previous) qc.setQueryData(key, ctx.previous);
      toast.error(errorMessage(err));
    },
    onSuccess: (profile) => {
      qc.setQueryData(key, profile);
      toast.success('Preferences saved');
    },
  });
}
