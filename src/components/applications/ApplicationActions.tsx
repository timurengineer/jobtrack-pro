import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRightLeft, Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useDeleteApplication, useUpdateApplicationStatus } from '@/hooks/useApplications';
import { useApplicationFormStore } from '@/store/applicationFormStore';
import { APPLICATION_STATUSES, ROUTES, STATUS_META } from '@/lib/constants';
import type { Application } from '@/types';

/** View / Edit / Move / Delete quick actions shared by cards, rows and the detail page. */
export function ApplicationActions({ application, onDeleted }: { application: Application; onDeleted?: () => void }) {
  const navigate = useNavigate();
  const openEdit = useApplicationFormStore((s) => s.openEdit);
  const del = useDeleteApplication();
  const status = useUpdateApplicationStatus();
  const [confirm, setConfirm] = useState(false);

  // Stop events (incl. those bubbling through portals) from reaching draggable/clickable parents.
  const stop = (e: React.SyntheticEvent) => e.stopPropagation();

  return (
    <span onClick={stop} onPointerDown={stop} onKeyDown={stop} className="contents">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            aria-label={`Actions for ${application.company_name}`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
          <DropdownMenuItem onSelect={() => navigate(ROUTES.application(application.id))}>
            <Eye /> View
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => openEdit(application)}>
            <Pencil /> Edit
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <ArrowRightLeft /> Move to
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              {APPLICATION_STATUSES.filter((s) => s !== application.status).map((s) => (
                <DropdownMenuItem key={s} onSelect={() => status.mutate({ app: application, status: s })}>
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: STATUS_META[s].color }} aria-hidden />
                  {STATUS_META[s].label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuItem destructive onSelect={() => setConfirm(true)}>
            <Trash2 /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Delete application?"
        description={`This permanently deletes ${application.company_name} — ${application.position}, including its contacts, documents, interviews and reminders.`}
        confirmLabel="Delete"
        onConfirm={async () => {
          await del.mutateAsync([application.id]);
          onDeleted?.();
        }}
      />
    </span>
  );
}
