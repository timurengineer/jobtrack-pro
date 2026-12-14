import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function RouteErrorBoundary() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Unexpected error';
  const isChunkError = /dynamically imported module|Loading chunk/i.test(message);

  return (
    <div className="flex min-h-dvh items-center justify-center p-4">
      <div role="alert" className="w-full max-w-md space-y-4 rounded-xl border bg-card p-6 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertTriangle className="h-6 w-6" aria-hidden />
        </div>
        <h1 className="text-lg font-semibold">{isChunkError ? 'A new version is available' : 'Something went wrong'}</h1>
        <p className="text-sm text-muted-foreground">{isChunkError ? 'Reload the page to get the latest version.' : message}</p>
        <div className="flex justify-center gap-2">
          <Button onClick={() => window.location.reload()}>Reload</Button>
          <Button variant="outline" onClick={() => window.location.assign('/')}>Go home</Button>
        </div>
      </div>
    </div>
  );
}
