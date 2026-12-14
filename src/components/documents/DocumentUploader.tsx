import { useState } from 'react';
import { Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FilePicker } from '@/components/applications/FilePicker';
import { useDocumentMutations } from '@/hooks/useDocuments';
import { DOCUMENT_TYPES, DOCUMENT_TYPE_LABELS } from '@/lib/constants';
import type { DocumentType } from '@/types';

export function DocumentUploader({ applicationId }: { applicationId: string }) {
  const [files, setFiles] = useState<File[]>([]);
  const [type, setType] = useState<DocumentType>('resume');
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const { upload } = useDocumentMutations(applicationId);

  const start = async () => {
    setProgress({ done: 0, total: files.length });
    for (const [i, file] of files.entries()) {
      try {
        await upload.mutateAsync({ file, fileType: type });
      } catch {
        /* toast shown by mutation */
      }
      setProgress({ done: i + 1, total: files.length });
    }
    setFiles([]);
    setProgress(null);
  };

  return (
    <div className="space-y-3 rounded-lg border bg-muted/30 p-4">
      <div className="grid gap-3 sm:grid-cols-[200px_1fr]">
        <div className="space-y-1.5">
          <Label htmlFor="doc-type">Document type</Label>
          <Select value={type} onValueChange={(v) => setType(v as DocumentType)}>
            <SelectTrigger id="doc-type"><SelectValue /></SelectTrigger>
            <SelectContent>
              {DOCUMENT_TYPES.map((t) => <SelectItem key={t} value={t}>{DOCUMENT_TYPE_LABELS[t]}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <FilePicker id="doc-upload" label="Choose or drop files" multiple files={files} onChange={setFiles} onError={(m) => toast.error(m)} disabled={!!progress} />
      </div>
      <div className="flex items-center justify-end gap-3">
        {progress && (
          <div className="flex flex-1 items-center gap-2" role="progressbar" aria-valuemin={0} aria-valuemax={progress.total} aria-valuenow={progress.done} aria-label="Upload progress">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-primary transition-all" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
            </div>
            <span className="text-xs text-muted-foreground">{progress.done}/{progress.total}</span>
          </div>
        )}
        <Button onClick={start} disabled={!files.length} loading={!!progress}>
          <Upload /> Upload {files.length > 0 && `(${files.length})`}
        </Button>
      </div>
    </div>
  );
}
