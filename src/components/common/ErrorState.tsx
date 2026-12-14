import { AlertTriangle, RefreshCw, ShieldAlert, WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toAppError } from '@/lib/errors';
import { cn } from '@/lib/utils';

interface ErrorStateProps {
  error: unknown;
  onRetry?: () => void;
  title?: string;
  className?: string;
}

export function ErrorState({ error, onRetry, title, className }: ErrorStateProps) {
  const appError = toAppError(error);
  const Icon = appError.kind === 'network' ? WifiOff : appError.kind === 'permission' ? ShieldAlert : AlertTriangle;
  return (
    <div role="alert" className={cn('flex flex-col items-center justify-center gap-3 py-12 text-center', className)}>
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <Icon className="h-7 w-7" aria-hidden />
      </div>
      <div className="space-y-1">
        <p className="font-semibold">{title ?? 'Something went wrong'}</p>
        <p className="mx-auto max-w-md text-sm text-muted-foreground">{appError.message}</p>
      </div>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          <RefreshCw /> Try again
        </Button>
      )}
    </div>
  );
}
