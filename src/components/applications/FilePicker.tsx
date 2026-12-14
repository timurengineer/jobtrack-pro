import { useRef } from 'react';
import { FileUp, X } from 'lucide-react';
import { ALLOWED_FILE_EXTENSIONS } from '@/lib/constants';
import { formatFileSize, cn } from '@/lib/utils';
import { validateFile } from '@/lib/validators';

interface FilePickerProps {
  id: string;
  label: string;
  files: File[];
  onChange: (files: File[]) => void;
  multiple?: boolean;
  onError?: (message: string) => void;
  disabled?: boolean;
}

/** Validates type (PDF/DOC/DOCX/PNG/JPG) and size (≤5MB) before accepting files. */
export function FilePicker({ id, label, files, onChange, multiple, onError, disabled }: FilePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const accept = (list: FileList | null) => {
    if (!list) return;
    const accepted: File[] = [];
    for (const file of Array.from(list)) {
      const error = validateFile(file);
      if (error) onError?.(error);
      else accepted.push(file);
    }
    onChange(multiple ? [...files, ...accepted] : accepted.slice(0, 1));
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (!disabled) accept(e.dataTransfer.files);
        }}
        className={cn(
          'flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-input p-3 text-sm transition-colors hover:border-primary hover:bg-primary/5 focus-within:ring-2 focus-within:ring-ring',
          disabled && 'pointer-events-none opacity-50',
        )}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <FileUp className="h-4 w-4" aria-hidden />
        </span>
        <span className="min-w-0">
          <span className="block font-medium">{label}</span>
          <span className="block text-xs text-muted-foreground">PDF, DOC, DOCX, PNG, JPG · max 5 MB</span>
        </span>
        <input
          ref={inputRef}
          id={id}
          type="file"
          className="sr-only"
          multiple={multiple}
          disabled={disabled}
          accept={ALLOWED_FILE_EXTENSIONS.join(',')}
          onChange={(e) => accept(e.target.files)}
        />
      </label>
      {files.length > 0 && (
        <ul className="space-y-1">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-2 rounded-md bg-muted px-2 py-1 text-xs">
              <span className="truncate">{f.name}</span>
              <span className="flex shrink-0 items-center gap-2 text-muted-foreground">
                {formatFileSize(f.size)}
                <button type="button" onClick={() => onChange(files.filter((_, j) => j !== i))} aria-label={`Remove ${f.name}`} className="rounded hover:text-foreground">
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
