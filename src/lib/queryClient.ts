import { QueryCache, QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { toAppError } from './errors';

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      // Only toast background refetch failures; initial failures render inline error states.
      if (query.state.data !== undefined) toast.error(toAppError(error).message);
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      retry: (count, error) => {
        const kind = toAppError(error).kind;
        if (kind === 'permission' || kind === 'auth' || kind === 'not_found' || kind === 'validation') return false;
        return count < 2;
      },
    },
    mutations: { retry: 0 },
  },
});
