import { useState } from 'react';
import { CalendarClock, Clock, ExternalLink, MapPin, Pencil, Plus, Trash2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { ListSkeleton } from '@/components/common/PageSkeleton';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { RichTextView } from '@/components/notes/RichTextEditor';
import { useInterviewMutations, useInterviews } from '@/hooks/useInterviews';
import { INTERVIEW_TYPE_LABELS } from '@/lib/constants';
import { cn, formatDateTime, timeAgo } from '@/lib/utils';
import type { Interview } from '@/types';
import { InterviewForm } from './InterviewForm';

export function InterviewList({ applicationId }: { applicationId: string }) {
  const { data, isLoading, error, refetch } = useInterviews(applicationId);
  const { create, update, remove } = useInterviewMutations(applicationId);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Interview | null>(null);
  const [deleting, setDeleting] = useState<Interview | null>(null);
  const now = new Date();

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>Interviews</CardTitle>
        <Button size="sm" onClick={openNew}><Plus /> Add interview</Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <ListSkeleton rows={2} />
        ) : error ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : !data?.length ? (
          <EmptyState icon={CalendarClock} title="No interviews scheduled" description="Add interviews to get reminders and keep feedback in one place."
            action={<Button size="sm" variant="outline" onClick={openNew}><Plus /> Schedule interview</Button>} />
        ) : (
          <ol className="space-y-3">
            {data.map((i) => {
              const upcoming = new Date(i.interview_date) > now;
              return (
                <li key={i.id} className={cn('rounded-lg border p-4', upcoming && 'border-primary/40 bg-primary/5')}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary">{INTERVIEW_TYPE_LABELS[i.interview_type]}</Badge>
                        <Badge variant={upcoming ? 'default' : 'muted'}>{upcoming ? `Upcoming · ${timeAgo(i.interview_date)}` : 'Completed'}</Badge>
                      </div>
                      <p className="text-sm font-medium">{formatDateTime(i.interview_date)} <span className="text-muted-foreground">({i.timezone})</span></p>
                    </div>
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => { setEditing(i); setFormOpen(true); }} aria-label="Edit interview"><Pencil /></Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setDeleting(i)} aria-label="Delete interview"><Trash2 /></Button>
                    </div>
                  </div>
                  <dl className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-3">
                    <div className="flex items-center gap-1.5"><Clock className="h-4 w-4" aria-hidden /><dt className="sr-only">Duration</dt><dd>{i.duration ?? 60} min</dd></div>
                    {!!i.interviewer_names?.length && (
                      <div className="flex items-center gap-1.5"><Users className="h-4 w-4" aria-hidden /><dt className="sr-only">Interviewers</dt><dd className="truncate">{i.interviewer_names.join(', ')}</dd></div>
                    )}
                    {i.location && <div className="flex items-center gap-1.5"><MapPin className="h-4 w-4" aria-hidden /><dt className="sr-only">Location</dt><dd className="truncate">{i.location}</dd></div>}
                  </dl>
                  {i.meeting_url && (
                    <Button asChild size="sm" variant="outline" className="mt-3">
                      <a href={i.meeting_url} target="_blank" rel="noopener noreferrer"><ExternalLink /> Join meeting</a>
                    </Button>
                  )}
                  {i.preparation_notes && (
                    <div className="mt-3">
                      <p className="text-xs font-semibold uppercase text-muted-foreground">Preparation</p>
                      <RichTextView html={i.preparation_notes} />
                    </div>
                  )}
                  {i.feedback && (
                    <div className="mt-3">
                      <p className="text-xs font-semibold uppercase text-muted-foreground">Feedback</p>
                      <RichTextView html={i.feedback} />
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </CardContent>

      <InterviewForm
        open={formOpen}
        onOpenChange={setFormOpen}
        interview={editing}
        onSubmit={(values) => (editing ? update.mutateAsync({ id: editing.id, input: values }) : create.mutateAsync(values))}
      />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete interview?"
        description="The interview and its reminder will be removed."
        confirmLabel="Delete"
        onConfirm={async () => { if (deleting) await remove.mutateAsync(deleting.id); }}
      />
    </Card>
  );
}
