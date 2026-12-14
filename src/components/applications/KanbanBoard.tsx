import { useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { APPLICATION_STATUSES, STATUS_META } from '@/lib/constants';
import { useUpdateApplicationStatus } from '@/hooks/useApplications';
import { useApplicationFormStore } from '@/store/applicationFormStore';
import type { Application, ApplicationStatus } from '@/types';
import { KanbanColumn } from './KanbanColumn';
import { ApplicationCardContent } from './ApplicationCard';

interface KanbanBoardProps {
  applications: Application[];
}

/** Drag & drop board. Status changes are optimistic with rollback (see useUpdateApplicationStatus). */
export function KanbanBoard({ applications }: KanbanBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const updateStatus = useUpdateApplicationStatus();
  const openCreate = useApplicationFormStore((s) => s.openCreate);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const columns = useMemo(() => {
    const map = Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, [] as Application[]])) as Record<ApplicationStatus, Application[]>;
    for (const a of applications) map[a.status].push(a);
    return map;
  }, [applications]);

  const active = activeId ? applications.find((a) => a.id === activeId) ?? null : null;

  const resolveStatus = (overId: string | number, overData?: Record<string, unknown>): ApplicationStatus | null => {
    if (overData?.type === 'column') return overData.status as ApplicationStatus;
    if (overData?.type === 'application') return (overData.application as Application).status;
    const id = String(overId);
    if (id.startsWith('column-')) return id.replace('column-', '') as ApplicationStatus;
    return applications.find((a) => a.id === id)?.status ?? null;
  };

  const onDragStart = (e: DragStartEvent) => setActiveId(String(e.active.id));

  const onDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    if (!e.over) return;
    const app = applications.find((a) => a.id === e.active.id);
    const target = resolveStatus(e.over.id, e.over.data.current);
    if (app && target && target !== app.status) updateStatus.mutate({ app, status: target });
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActiveId(null)}
      accessibility={{
        announcements: {
          onDragStart: ({ active: a }) => `Picked up ${applications.find((x) => x.id === a.id)?.company_name ?? 'card'}.`,
          onDragOver: ({ over }) => {
            const s = over ? resolveStatus(over.id, over.data.current) : null;
            return s ? `Over ${STATUS_META[s].label} column.` : 'Not over a column.';
          },
          onDragEnd: ({ over }) => {
            const s = over ? resolveStatus(over.id, over.data.current) : null;
            return s ? `Dropped in ${STATUS_META[s].label}.` : 'Dropped.';
          },
          onDragCancel: () => 'Drag cancelled.',
        },
      }}
    >
      <div className="-mx-4 flex snap-x gap-2.5 overflow-x-auto px-4 pb-4 sm:-mx-10 sm:px-10 lg:-mx-12 lg:px-12" style={{ minHeight: 'calc(100dvh - 300px)' }}>
        {APPLICATION_STATUSES.map((status) => (
          <KanbanColumn key={status} status={status} applications={columns[status]} onAdd={openCreate} />
        ))}
      </div>
      <DragOverlay dropAnimation={{ duration: 180, easing: 'ease-out' }}>
        {active ? <div className="w-[264px] sm:w-[280px]"><ApplicationCardContent application={active} overlay /></div> : null}
      </DragOverlay>
    </DndContext>
  );
}
