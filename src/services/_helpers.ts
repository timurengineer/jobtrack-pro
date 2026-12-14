import { supabase } from '@/lib/supabase';
import { AppError, toAppError } from '@/lib/errors';

/** Returns the current user id or throws an auth error. */
export async function requireUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw toAppError(error);
  const id = data.session?.user.id;
  if (!id) throw new AppError('Your session has expired. Please log in again.', 'auth');
  return id;
}

/** Unwraps a Supabase response, throwing a normalized AppError on failure. */
export function unwrap<R extends { data: unknown; error: unknown }>(res: R, fallback?: string): NonNullable<R['data']> {
  if (res.error) throw toAppError(res.error, fallback);
  if (res.data === null || res.data === undefined) throw new AppError(fallback ?? 'Not found', 'not_found');
  return res.data as NonNullable<R['data']>;
}
