import { supabase } from '@/lib/supabase';
import { toAppError } from '@/lib/errors';
import { buildStoragePath, getSignedUrl, removeFiles, uploadFile } from '@/lib/storage';
import { documentUploadSchema } from '@/lib/validators';
import type { AppDocument, DocumentType } from '@/types';
import { requireUserId, unwrap } from './_helpers';

export const documentsService = {
  async list(applicationId: string): Promise<AppDocument[]> {
    return unwrap(
      await supabase.from('documents').select('*').eq('application_id', applicationId).order('uploaded_at', { ascending: false }),
      'Could not load documents',
    );
  },

  async upload(applicationId: string, file: File, fileType: DocumentType): Promise<AppDocument> {
    const uid = await requireUserId();
    documentUploadSchema.parse({ application_id: applicationId, file_type: fileType, file });
    const path = buildStoragePath(uid, applicationId, file.name);
    await uploadFile(path, file);

    const res = await supabase
      .from('documents')
      .insert({
        user_id: uid,
        application_id: applicationId,
        file_name: file.name.slice(0, 255),
        storage_path: path,
        file_url: null, // private bucket: generate signed URLs on demand
        file_type: fileType,
        mime_type: file.type,
        file_size: file.size,
      })
      .select('*')
      .single();

    if (res.error) {
      await removeFiles([path]).catch(() => undefined);
      throw toAppError(res.error, 'Could not save document');
    }
    return res.data;
  },

  async downloadUrl(doc: AppDocument, asAttachment = true): Promise<string> {
    return getSignedUrl(doc.storage_path, 600, asAttachment ? doc.file_name : undefined);
  },

  async remove(doc: AppDocument): Promise<void> {
    const { error } = await supabase.from('documents').delete().eq('id', doc.id);
    if (error) throw toAppError(error, 'Could not delete document');
    await removeFiles([doc.storage_path]).catch(() => undefined);
  },
};
