import { STORAGE_BUCKET } from './constants';
import { supabase } from './supabase';
import { toAppError } from './errors';

/** Strips characters that are unsafe in storage keys while keeping the extension. */
export function safeFileName(name: string): string {
  const dot = name.lastIndexOf('.');
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .normalize('NFKD')
    .replace(/[^\w.-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
  const ext = dot > 0 ? name.slice(dot).toLowerCase().replace(/[^\w.]/g, '') : '';
  return `${base || 'file'}${ext}`;
}

/** {user_id}/{application_id}/{timestamp}-{filename} */
export function buildStoragePath(userId: string, applicationId: string, fileName: string): string {
  return `${userId}/${applicationId}/${Date.now()}-${safeFileName(fileName)}`;
}

export async function uploadFile(path: string, file: File) {
  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type,
  });
  if (error) throw toAppError(error, 'File upload failed');
}

export async function getSignedUrl(path: string, expiresIn = 60 * 10, download?: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(path, expiresIn, download ? { download } : undefined);
  if (error || !data) throw toAppError(error, 'Could not create download link');
  return data.signedUrl;
}

export async function removeFiles(paths: string[]) {
  if (paths.length === 0) return;
  const { error } = await supabase.storage.from(STORAGE_BUCKET).remove(paths);
  if (error) throw toAppError(error, 'Could not delete file');
}
