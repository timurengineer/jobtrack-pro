import { RouterProvider } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { SetupRequired } from '@/components/common/SetupRequired';
import { queryClient } from '@/lib/queryClient';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useAuthListener } from '@/hooks/useAuth';
import { router } from './router';

function AuthBootstrap() {
  useAuthListener();
  return null;
}

export default function App() {
  if (!isSupabaseConfigured) return <SetupRequired />;
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={300}>
        <AuthBootstrap />
        <RouterProvider router={router} />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
