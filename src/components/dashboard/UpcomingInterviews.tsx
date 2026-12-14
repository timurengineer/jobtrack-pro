import { Link } from 'react-router-dom';
import { CalendarClock, ExternalLink } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CompanyLogo } from '@/components/common/CompanyLogo';
import { EmptyState } from '@/components/common/EmptyState';
import { ListSkeleton } from '@/components/common/PageSkeleton';
import { INTERVIEW_TYPE_LABELS, ROUTES } from '@/lib/constants';
import { formatDate, timeAgo } from '@/lib/utils';
import { format } from 'date-fns';
import type { InterviewWithApplication } from '@/types';

export function UpcomingInterviews({ interviews, loading }: { interviews: InterviewWithApplication[]; loading?: boolean }) {
  const now = new Date();
  const upcoming = interviews.filter((i) => new Date(i.interview_date) > now).slice(0, 5);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><CalendarClock className="h-4 w-4 text-muted-foreground" aria-hidden /> Upcoming interviews</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <ListSkeleton rows={3} />
        ) : !upcoming.length ? (
          <EmptyState icon={CalendarClock} title="No upcoming interviews" description="Scheduled interviews will show up here." compact />
        ) : (
          <ul className="space-y-3">
            {upcoming.map((i) => (
              <li key={i.id} className="flex items-center gap-3">
                <div className="flex w-11 shrink-0 flex-col items-center overflow-hidden rounded-md border bg-card pb-1">
                  <span className="w-full bg-destructive/90 py-px text-center text-[10px] font-semibold uppercase text-white">{format(new Date(i.interview_date), 'MMM')}</span>
                  <span className="mt-0.5 text-base font-semibold leading-none">{format(new Date(i.interview_date), 'd')}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <Link to={ROUTES.application(i.application_id)} className="flex items-center gap-2 truncate text-sm font-medium hover:underline">
                    <CompanyLogo name={i.applications?.company_name ?? '?'} size="sm" className="h-5 w-5 text-[9px]" />
                    {i.applications?.company_name}
                  </Link>
                  <p className="truncate text-xs text-muted-foreground">
                    {INTERVIEW_TYPE_LABELS[i.interview_type]} · {format(new Date(i.interview_date), 'HH:mm')} · {timeAgo(i.interview_date)}
                  </p>
                </div>
                {i.meeting_url && (
                  <Button asChild size="icon" variant="ghost" className="h-8 w-8">
                    <a href={i.meeting_url} target="_blank" rel="noopener noreferrer" aria-label={`Join meeting on ${formatDate(i.interview_date)}`}><ExternalLink /></a>
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
