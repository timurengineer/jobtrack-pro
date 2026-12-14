import { Link } from 'react-router-dom';
import { AlarmClock, Check, MailWarning } from 'lucide-react';
import { addDays } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/common/EmptyState';
import { ListSkeleton } from '@/components/common/PageSkeleton';
import { useReminderMutations } from '@/hooks/useReminders';
import { NO_RESPONSE_DAYS, ROUTES } from '@/lib/constants';
import { cn, daysBetween, formatDateTime, toDate } from '@/lib/utils';
import type { Application, ReminderWithApplication } from '@/types';

interface FollowUpAlertsProps {
  reminders: ReminderWithApplication[];
  noResponse: Application[];
  loading?: boolean;
}

/** Follow-ups due in the next 7 days (or overdue) + applications with no response for 14+ days. */
export function FollowUpAlerts({ reminders, noResponse, loading }: FollowUpAlertsProps) {
  const { markDone } = useReminderMutations();
  const horizon = addDays(new Date(), 7);
  const due = reminders
    .filter((r) => !r.is_sent && r.reminder_type !== 'interview' && new Date(r.reminder_date) <= horizon)
    .slice(0, 6);
  const now = new Date();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><AlarmClock className="h-4 w-4 text-warning" aria-hidden /> Follow-ups needed</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {loading ? (
          <ListSkeleton rows={3} />
        ) : !due.length && !noResponse.length ? (
          <EmptyState icon={Check} title="You're all caught up" description="No follow-ups due and no stale applications." compact />
        ) : (
          <>
            {due.length > 0 && (
              <ul className="space-y-2">
                {due.map((r) => {
                  const overdue = new Date(r.reminder_date) < now;
                  return (
                    <li key={r.id} className={cn('flex items-center gap-3 rounded-lg border p-2.5', overdue && 'border-destructive/40 bg-destructive/5')}>
                      <AlarmClock className={cn('h-4 w-4 shrink-0', overdue ? 'text-destructive' : 'text-warning')} aria-hidden />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{r.message}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {r.applications && (
                            <Link to={ROUTES.application(r.applications.id)} className="hover:underline">{r.applications.company_name} · </Link>
                          )}
                          {overdue ? <span className="text-destructive">Overdue · </span> : null}
                          {formatDateTime(r.reminder_date)}
                        </p>
                      </div>
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => markDone.mutate(r.id)} aria-label="Mark as done"><Check /></Button>
                    </li>
                  );
                })}
              </ul>
            )}
            {noResponse.length > 0 && (
              <div className="space-y-2">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase text-muted-foreground">
                  <MailWarning className="h-3.5 w-3.5 text-destructive" aria-hidden /> No response for {NO_RESPONSE_DAYS}+ days
                </p>
                <ul className="space-y-1">
                  {noResponse.slice(0, 5).map((a) => {
                    const applied = toDate(a.applied_date);
                    return (
                      <li key={a.id}>
                        <Link to={ROUTES.application(a.id)} className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent">
                          <span className="truncate"><span className="font-medium">{a.company_name}</span> <span className="text-muted-foreground">· {a.position}</span></span>
                          <span className="shrink-0 text-xs text-destructive">{applied ? daysBetween(applied, now) : '?'}d</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
