import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { STATUS_META } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { Application, ApplicationStatus } from '@/types';
import { ApplicationCard } from './ApplicationCard';

interface KanbanColumnProps {
  status: ApplicationStatus;
  applications: Application[];
  onAdd: (status: ApplicationStatus) => void;
}

export function KanbanColumn({ status, applications, onAdd }: KanbanColumnProps) {
  const meta = STATUS_META[status];
  const { setNodeRef, isOver } = useDroppable({ id: `column-${status}`, data: { type: 'column', status } });

  return (
    <section
      className="flex w-[280px] shrink-0 snap-start flex-col rounded-xl bg-muted/50 sm:w-[300px]"
      aria-label={`${meta.label} column, ${applications.length} applications`}
    >
      <header className="flex items-center justify-between gap-2 border-t-4 px-3 py-2.5" style={{ borderTopColor: meta.color, borderTopLeftRadius: 12, borderTopRightRadius: 12 }}>
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold">{meta.label}</h2>
          <span className="rounded-full bg-background px-2 py-0.5 text-xs font-medium text-muted-foreground">{applications.length}</span>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onAdd(status)} aria-label={`Add application to ${meta.label}`}>
          <Plus />
        </Button>
      </header>
      <SortableContext items={applications.map((a) => a.id)} strategy={verticalListSortingStrategy}>
        <div
          ref={setNodeRef}
          className={cn(
            'flex min-h-[120px] flex-1 flex-col gap-2 overflow-y-auto p-2 transition-colors scrollbar-thin',
            isOver && 'rounded-b-xl bg-primary/5 ring-2 ring-inset ring-primary/30',
          )}
        >
          {applications.map((a) => (
            <ApplicationCard key={a.id} application={a} />
          ))}
          {applications.length === 0 && (
            <div className="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed border-border/80 p-4 text-center text-xs text-muted-foreground">
              Drop here
            </div>
          )}
        </div>
      </SortableContext>
    </section>
  );
}
