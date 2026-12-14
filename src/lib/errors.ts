export type AppErrorKind = 'auth' | 'network' | 'permission' | 'validation' | 'not_found' | 'storage' | 'unknown';

export class AppError extends Error {
  kind: AppErrorKind;
  cause?: unknown;
  constructor(message: string, kind: AppErrorKind = 'unknown', cause?: unknown) {
    super(message);
    this.name = 'AppError';
    this.kind = kind;
    this.cause = cause;
  }
}

interface MaybeSupabaseError {
  message?: string;
  code?: string;
  status?: number;
  name?: string;
  details?: string;
}

/** Normalizes Supabase / fetch / Zod errors into a human friendly AppError. */
export function toAppError(err: unknown, fallback = 'Something went wrong'): AppError {
  if (err instanceof AppError) return err;
  if (err && typeof err === 'object' && 'issues' in err && Array.isArray((err as { issues: unknown[] }).issues)) {
    const first = (err as { issues: { message: string; path: (string | number)[] }[] }).issues[0];
    return new AppError(first ? `${first.path.join('.') || 'Input'}: ${first.message}` : 'Invalid input', 'validation', err);
  }
  const e = (err ?? {}) as MaybeSupabaseError;
  const message = e.message ?? (typeof err === 'string' ? err : fallback);

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return new AppError('You appear to be offline. Check your connection and try again.', 'network', err);
  }
  if (/failed to fetch|networkerror|load failed/i.test(message)) {
    return new AppError('Network error — could not reach the server.', 'network', err);
  }
  if (e.code === '42501' || /row-level security|permission denied/i.test(message) || e.status === 403) {
    return new AppError('You do not have permission to perform this action.', 'permission', err);
  }
  if (e.code === 'PGRST116') return new AppError('The requested item was not found.', 'not_found', err);
  if (e.code === '23514') return new AppError(`Validation failed: ${e.details ?? message}`, 'validation', err);
  if (e.name?.startsWith('Auth') || e.status === 401 || /invalid login|jwt|token/i.test(message)) {
    return new AppError(message, 'auth', err);
  }
  if (e.name === 'StorageError' || /bucket|object/i.test(message)) return new AppError(message, 'storage', err);
  return new AppError(message || fallback, 'unknown', err);
}

export function errorMessage(err: unknown): string {
  return toAppError(err).message;
}
