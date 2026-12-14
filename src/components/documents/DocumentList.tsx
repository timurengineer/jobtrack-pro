import { useState } from 'react';
import { Download, Eye, FileImage, FileText, FolderOpen, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { ListSkeleton } from '@/components/common/PageSkeleton';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useDocumentMutations, useDocuments } from '@/hooks/useDocuments';
import { DOCUMENT_TYPES, DOCUMENT_TYPE_LABELS } from '@/lib/constants';
import { formatDate, formatFileSize } from '@/lib/utils';
import type { AppDocument } from '@/types';
import { DocumentUploader } from './DocumentUploader';

export function DocumentList({ applicationId }: { applicationId: string }) {
  const { data, isLoading, error, refetch } = useDocuments(applicationId);
  const { remove, download } = useDocumentMutations(applicationId);
  const [deleting, setDeleting] = useState<AppDocument | null>(null);

  const grouped = DOCUMENT_TYPES.map((type) => ({ type, docs: (data ?? []).filter((d) => d.file_type === type) })).filter((g) => g.docs.length);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Documents</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <DocumentUploader applicationId={applicationId} />
        {isLoading ? (
          <ListSkeleton rows={2} />
        ) : error ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : !data?.length ? (
          <EmptyState icon={FolderOpen} title="No documents yet" description="Upload the resume and cover letter you sent for this role." compact />
        ) : (
          grouped.map(({ type, docs }) => (
            <section key={type} className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{DOCUMENT_TYPE_LABELS[type]}</h3>
              <ul className="space-y-2">
                {docs.map((d) => {
                  const Icon = d.mime_type?.startsWith('image/') ? FileImage : FileText;
                  return (
                    <li key={d.id} className="flex items-center gap-3 rounded-lg border p-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-5 w-5" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{d.file_name}</p>
                        <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <Badge variant="muted">{DOCUMENT_TYPE_LABELS[d.file_type]}</Badge>
                          <span>{formatFileSize(d.file_size)}</span>
                          <span>· {formatDate(d.uploaded_at)}</span>
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => download(d, false)} aria-label={`Preview ${d.file_name}`}>
                          <Eye />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => download(d)} aria-label={`Download ${d.file_name}`}>
                          <Download />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setDeleting(d)} aria-label={`Delete ${d.file_name}`}>
                          <Trash2 />
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </CardContent>
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete document?"
        description={deleting ? `${deleting.file_name} will be permanently removed from storage.` : undefined}
        confirmLabel="Delete"
        onConfirm={async () => { if (deleting) await remove.mutateAsync(deleting); }}
      />
    </Card>
  );
}
