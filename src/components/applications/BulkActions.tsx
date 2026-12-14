import { useState } from 'react';
import { ArrowRightLeft, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useBulkUpdateStatus, useDeleteApplication } from '@/hooks/useApplications';
import { APPLICATION_STATUSES, STATUS_META } from '@/lib/constants';
import type { Application } from '@/types';
import { ExportMenu } from './ExportMenu';

interface BulkActionsProps {
  selected: Application[];
  onClear: () => void;
}

export function BulkActions({ selected, onClear }: BulkActionsProps) {
  const [confirm, setConfirm] = useState(false);
  const bulkStatus = useBulkUpdateStatus();
  const del = useDeleteApplication();
  if (!selected.length) return null;

  return (
    <div
      role="region"
      aria-label="Bulk actions"
      className="flex flex-wrap items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 animate-in fade-in slide-in-from-top-1"
    >
      <span className="text-sm font-medium">{selected.length} selected</span>
      <div className="ml-auto flex flex-wrap items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" loading={bulkStatus.isPending}>
              <ArrowRightLeft /> Change status
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {APPLICATION_STATUSES.map((s) => (
              <DropdownMenuItem key={s} onSelect={() => bulkStatus.mutate({ apps: selected, status: s }, { onSuccess: onClear })}>
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: STATUS_META[s].color }} aria-hidden />
                {STATUS_META[s].label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <ExportMenu applications={selected} label="Export selected" scope={`${selected.length} selected`} size="sm" />
        <Button variant="destructive" size="sm" onClick={() => setConfirm(true)}>
          <Trash2 /> Delete
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClear} aria-label="Clear selection">
          <X />
        </Button>
      </div>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title={`Delete ${selected.length} application(s)?`}
        description="This permanently deletes the selected applications along with their contacts, documents, interviews and reminders."
        confirmLabel="Delete all"
        onConfirm={async () => {
          await del.mutateAsync(selected.map((a) => a.id));
          onClear();
        }}
      />
    </div>
  );
}
