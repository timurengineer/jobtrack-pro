import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2';

/**
 * Reads a Supabase key from the Edge Function environment.
 * Supports both the new key system (SUPABASE_SECRET_KEYS / SUPABASE_PUBLISHABLE_KEYS,
 * JSON objects like {"default":"sb_secret_..."}) and the legacy JWT keys.
 */
function keyFromEnv(jsonVar: string, legacyVar: string): string | undefined {
  const json = Deno.env.get(jsonVar);
  if (json) {
    try {
      const parsed = JSON.parse(json) as Record<string, string>;
      const value = parsed.default ?? Object.values(parsed)[0];
      if (value) return value;
    } catch {
      /* fall through to legacy */
    }
  }
  return Deno.env.get(legacyVar) ?? undefined;
}

export const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
export const SECRET_KEY = keyFromEnv('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY');
export const PUBLISHABLE_KEY = keyFromEnv('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY');

/** Server-only client that bypasses RLS. Never ship this key to the browser. */
export function adminClient(): SupabaseClient {
  if (!SUPABASE_URL || !SECRET_KEY) throw new Error('SUPABASE_URL / secret key are not configured');
  return createClient(SUPABASE_URL, SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Scheduled functions are protected by a shared secret (CRON_SECRET). */
export function isAuthorizedCron(req: Request): boolean {
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  const cronSecret = Deno.env.get('CRON_SECRET');
  return Boolean(token) && Boolean(cronSecret) && token === cronSecret;
}
