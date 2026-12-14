import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { documentsService } from '@/services/documents.service';
import { QUERY_KEYS } from '@/lib/constants';
import { errorMessage } from '@/lib/errors';
import type { AppDocument, DocumentType } from '@/types';

export function useDocuments(applicationId: string) {
  return useQuery({ queryKey: QUERY_KEYS.documents(applicationId), queryFn: () => documentsService.list(applicationId) });
}

export function useDocumentMutations(applicationId: string) {
  const qc = useQueryClient();
  const key = QUERY_KEYS.documents(applicationId);

  const upload = useMutation({
    mutationFn: ({ file, fileType }: { file: File; fileType: DocumentType }) =>
      documentsService.upload(applicationId, file, fileType),
    onSuccess: (doc) => {
      qc.setQueryData<AppDocument[]>(key, (old) => [doc, ...(old ?? [])]);
      toast.success(`${doc.file_name} uploaded`);
    },
    onError: (err) => toast.error(`Upload failed: ${errorMessage(err)}`),
    onSettled: () => {
      qc.invalidateQueries({ queryKey: key });
      qc.invalidateQueries({ queryKey: ['activity'] });
    },
  });

  const remove = useMutation({
    mutationFn: (doc: AppDocument) => documentsService.remove(doc),
    onMutate: async (doc) => {
      await qc.cancelQueries({ queryKey: key });
      const previous = qc.getQueryData<AppDocument[]>(key);
      qc.setQueryData<AppDocument[]>(key, (old) => old?.filter((d) => d.id !== doc.id));
      return { previous };
    },
    onError: (err, _v, ctx) => {
      if (ctx?.previous) qc.setQueryData(key, ctx.previous);
      toast.error(errorMessage(err));
    },
    onSuccess: () => toast.success('Document deleted'),
    onSettled: () => {
      qc.invalidateQueries({ queryKey: key });
      qc.invalidateQueries({ queryKey: ['activity'] });
    },
  });

  const download = async (doc: AppDocument, asAttachment = true) => {
    try {
      const url = await documentsService.downloadUrl(doc, asAttachment);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return { upload, remove, download };
}
