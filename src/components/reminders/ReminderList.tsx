import { useState } from 'react';
import { AlarmClock, Check, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { ListSkeleton } from '@/components/common/PageSkeleton';
import { useReminderMutations, useReminders } from '@/hooks/useReminders';
import { REMINDER_TYPE_LABELS } from '@/lib/constants';
import { cn, formatDateTime, timeAgo } from '@/lib/utils';
import type { Reminder } from '@/types';
import { ReminderForm } from './ReminderForm';

export function ReminderList({ applicationId }: { applicationId: string }) {
  const { data, isLoading, error, refetch } = useReminders(applicationId);
  const { create, update, markDone, remove } = useReminderMutations();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Reminder | null>(null);

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>Reminders</CardTitle>
        <Button size="sm" variant="outline" onClick={openNew}><Plus /> Add reminder</Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <ListSkeleton rows={2} />
        ) : error ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : !data?.length ? (
          <EmptyState icon={AlarmClock} title="No reminders" description="Set a follow-up so you never forget to check in." compact />
        ) : (
          <ul className="space-y-2">
            {data.map((r) => {
              const overdue = !r.is_sent && new Date(r.reminder_date) < new Date();
              return (
                <li key={r.id} className={cn('flex items-center gap-3 rounded-lg border p-3', r.is_sent && 'opacity-60')}>
                  <AlarmClock className={cn('h-5 w-5 shrink-0', overdue ? 'text-destructive' : 'text-warning')} aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className={cn('truncate text-sm font-medium', r.is_sent && 'line-through')}>{r.message}</p>
                    <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="muted">{REMINDER_TYPE_LABELS[r.reminder_type]}</Badge>
                      <span title={formatDateTime(r.reminder_date)}>{formatDateTime(r.reminder_date)} · {timeAgo(r.reminder_date)}</span>
                      {overdue && <span className="font-medium text-destructive">Overdue</span>}
                      {r.is_sent && <span>Sent</span>}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    {!r.is_sent && (
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => markDone.mutate(r.id)} aria-label="Mark reminder done"><Check /></Button>
                    )}
                    {r.reminder_type !== 'interview' && (
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => { setEditing(r); setFormOpen(true); }} aria-label="Edit reminder"><Pencil /></Button>
                    )}
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => remove.mutate(r.id)} aria-label="Delete reminder"><Trash2 /></Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
      <ReminderForm
        open={formOpen}
        onOpenChange={setFormOpen}
        applicationId={applicationId}
        reminder={editing}
        onSubmit={(values) => (editing ? update.mutateAsync({ id: editing.id, input: values }) : create.mutateAsync(values))}
      />
    </Card>
  );
}
