import { Link, useParams } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/common/ErrorState';
import { EmptyState } from '@/components/common/EmptyState';
import { ApplicationDetail } from '@/components/applications/ApplicationDetail';
import { useApplication } from '@/hooks/useApplication';
import { toAppError } from '@/lib/errors';
import { ROUTES } from '@/lib/constants';

export default function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, error, refetch } = useApplication(id);

  if (isLoading) {
    return (
      <div className="page-container space-y-6">
        <Skeleton className="h-6 w-20" />
        <div className="flex gap-4"><Skeleton className="h-14 w-14 rounded-lg" /><div className="space-y-2"><Skeleton className="h-8 w-64" /><Skeleton className="h-4 w-40" /></div></div>
        <Skeleton className="h-10 w-full max-w-xl" />
        <div className="grid gap-6 xl:grid-cols-3"><Skeleton className="h-96 xl:col-span-2" /><Skeleton className="h-96" /></div>
      </div>
    );
  }

  if (error && toAppError(error).kind !== 'not_found') {
    return <div className="page-container"><ErrorState error={error} onRetry={() => refetch()} /></div>;
  }

  if (!data) {
    return (
      <div className="page-container">
        <EmptyState
          icon={SearchX}
          title="Application not found"
          description="It may have been deleted, or you don't have access to it."
          action={<Button asChild><Link to={ROUTES.applications}>Back to applications</Link></Button>}
        />
      </div>
    );
  }

  return <ApplicationDetail application={data} />;
}
