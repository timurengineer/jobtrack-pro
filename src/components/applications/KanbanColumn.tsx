import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { STATUS_META } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { Tag } from '@/components/common/Badges';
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
      className="flex w-[264px] shrink-0 snap-start flex-col rounded-lg sm:w-[280px]"
      style={{ backgroundColor: `color-mix(in srgb, ${meta.color} 5%, transparent)` }}
      aria-label={`${meta.label} column, ${applications.length} applications`}
    >
      <header className="flex items-center justify-between gap-2 px-2 pb-1 pt-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm">
            <Tag color={meta.color} dot>{meta.label}</Tag>
          </h2>
          <span className="text-sm tabular-nums text-muted-foreground">{applications.length}</span>
        </div>
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => onAdd(status)} aria-label={`Add application to ${meta.label}`}>
          <Plus />
        </Button>
      </header>
      <SortableContext items={applications.map((a) => a.id)} strategy={verticalListSortingStrategy}>
        <div
          ref={setNodeRef}
          className={cn(
            'flex min-h-[120px] flex-1 flex-col gap-1.5 overflow-y-auto p-1.5 transition-colors scrollbar-thin',
            isOver && 'rounded-b-lg bg-primary/5 ring-2 ring-inset ring-primary/25',
          )}
        >
          {applications.map((a) => (
            <ApplicationCard key={a.id} application={a} />
          ))}
          {applications.length === 0 && (
            <button
              type="button"
              onClick={() => onAdd(status)}
              className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-sm text-muted-foreground hover:bg-accent"
            >
              <Plus className="h-4 w-4" aria-hidden /> New
            </button>
          )}
        </div>
      </SortableContext>
    </section>
  );
}
