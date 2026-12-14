// Supabase Edge Function: delete-account
// Called by the signed-in user from Settings → Account → Delete account.
// Verifies the caller's JWT, removes their storage files, then deletes the auth user.
// All table rows are removed by ON DELETE CASCADE.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { adminClient, PUBLISHABLE_KEY, SUPABASE_URL } from '../_shared/supabaseAdmin.ts';
import { corsHeaders, json } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) return json({ error: 'Missing Authorization header' }, 401);

  const body = await req.json().catch(() => ({}));
  if (body?.confirm !== 'DELETE') return json({ error: 'Confirmation text must be DELETE' }, 400);

  const userClient = createClient(SUPABASE_URL, PUBLISHABLE_KEY!, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false },
  });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) return json({ error: 'Invalid session' }, 401);
  const uid = userData.user.id;

  const admin = adminClient();

  // Remove every file under {uid}/ in the documents bucket
  const { data: docs } = await admin.from('documents').select('storage_path').eq('user_id', uid);
  const paths = (docs ?? []).map((d) => d.storage_path as string);
  for (let i = 0; i < paths.length; i += 100) {
    await admin.storage.from('documents').remove(paths.slice(i, i + 100));
  }

  const { error } = await admin.auth.admin.deleteUser(uid);
  if (error) return json({ error: error.message }, 500);

  return json({ deleted: true });
});
