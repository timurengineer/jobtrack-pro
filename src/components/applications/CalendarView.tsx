import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import type { EventClickArg, EventDropArg, EventInput } from '@fullcalendar/core';
import { addMinutes } from 'date-fns';
import { ExternalLink } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/common/ErrorState';
import { useAllInterviews, useRescheduleInterview } from '@/hooks/useInterviews';
import { useAllReminders, useRescheduleReminder } from '@/hooks/useReminders';
import { useUpdateApplication } from '@/hooks/useApplications';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { CALENDAR_COLORS, INTERVIEW_TYPE_LABELS, REMINDER_TYPE_LABELS, ROUTES } from '@/lib/constants';
import { formatDate, formatDateTime, toISODate } from '@/lib/utils';
import type { Application, CalendarEventMeta } from '@/types';

const LEGEND: { kind: keyof typeof CALENDAR_COLORS; label: string }[] = [
  { kind: 'interview', label: 'Interview' },
  { kind: 'deadline', label: 'Application deadline' },
  { kind: 'reminder', label: 'Follow-up / reminder' },
  { kind: 'expected_response', label: 'Expected response' },
];

interface CalendarViewProps {
  applications: Application[];
}

export function CalendarView({ applications }: CalendarViewProps) {
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width: 640px)');
  const interviews = useAllInterviews();
  const reminders = useAllReminders();
  const rescheduleInterview = useRescheduleInterview();
  const rescheduleReminder = useRescheduleReminder();
  const updateApp = useUpdateApplication();
  const [selected, setSelected] = useState<(CalendarEventMeta & { start: Date | null }) | null>(null);

  const events = useMemo<EventInput[]>(() => {
    const appIds = new Set(applications.map((a) => a.id));
    const list: EventInput[] = [];

    for (const i of interviews.data ?? []) {
      if (!appIds.has(i.application_id)) continue;
      const start = new Date(i.interview_date);
      list.push({
        id: `interview-${i.id}`,
        title: `${INTERVIEW_TYPE_LABELS[i.interview_type]} · ${i.applications?.company_name ?? 'Interview'}`,
        start,
        end: addMinutes(start, i.duration ?? 60),
        color: CALENDAR_COLORS.interview,
        extendedProps: {
          kind: 'interview',
          applicationId: i.application_id,
          entityId: i.id,
          title: `${INTERVIEW_TYPE_LABELS[i.interview_type]} interview — ${i.applications?.company_name ?? ''}`,
          description: [i.applications?.position, i.meeting_url ?? i.location, (i.interviewer_names ?? []).join(', ')].filter(Boolean).join(' · '),
        } satisfies CalendarEventMeta,
      });
    }

    for (const r of reminders.data ?? []) {
      if (r.application_id && !appIds.has(r.application_id)) continue;
      if (r.reminder_type === 'interview') continue; // interview itself is already on the calendar
      list.push({
        id: `reminder-${r.id}`,
        title: `${REMINDER_TYPE_LABELS[r.reminder_type]}: ${r.message}`,
        start: r.reminder_date,
        color: CALENDAR_COLORS.reminder,
        classNames: r.is_sent ? ['opacity-60', 'line-through'] : [],
        extendedProps: {
          kind: 'reminder',
          applicationId: r.application_id,
          entityId: r.id,
          title: `${REMINDER_TYPE_LABELS[r.reminder_type]} reminder`,
          description: `${r.message}${r.applications ? ` — ${r.applications.company_name}` : ''}${r.is_sent ? ' (sent)' : ''}`,
        } satisfies CalendarEventMeta,
      });
    }

    for (const a of applications) {
      if (a.job_deadline) {
        list.push({
          id: `deadline-${a.id}`,
          title: `Deadline · ${a.company_name}`,
          start: a.job_deadline,
          allDay: true,
          color: CALENDAR_COLORS.deadline,
          extendedProps: { kind: 'deadline', applicationId: a.id, entityId: a.id, title: `Application deadline — ${a.company_name}`, description: a.position } satisfies CalendarEventMeta,
        });
      }
      if (a.expected_response_date) {
        list.push({
          id: `response-${a.id}`,
          title: `Response due · ${a.company_name}`,
          start: a.expected_response_date,
          allDay: true,
          color: CALENDAR_COLORS.expected_response,
          extendedProps: {
            kind: 'expected_response',
            applicationId: a.id,
            entityId: a.id,
            title: `Expected response — ${a.company_name}`,
            description: a.position,
          } satisfies CalendarEventMeta,
        });
      }
    }
    return list;
  }, [applications, interviews.data, reminders.data]);

  const onEventDrop = async (info: EventDropArg) => {
    const meta = info.event.extendedProps as CalendarEventMeta;
    const start = info.event.start;
    if (!start) return info.revert();
    try {
      if (meta.kind === 'interview') await rescheduleInterview.mutateAsync({ id: meta.entityId, date: start });
      else if (meta.kind === 'reminder') await rescheduleReminder.mutateAsync({ id: meta.entityId, date: start });
      else if (meta.kind === 'deadline') await updateApp.mutateAsync({ id: meta.entityId, patch: { job_deadline: toISODate(start) }, silent: true });
      else if (meta.kind === 'expected_response') await updateApp.mutateAsync({ id: meta.entityId, patch: { expected_response_date: toISODate(start) }, silent: true });
    } catch {
      info.revert();
    }
  };

  const onEventClick = (info: EventClickArg) => {
    info.jsEvent.preventDefault();
    setSelected({ ...(info.event.extendedProps as CalendarEventMeta), start: info.event.start });
  };

  if (interviews.error || reminders.error) {
    return <ErrorState error={interviews.error ?? reminders.error} onRetry={() => { interviews.refetch(); reminders.refetch(); }} />;
  }

  if (interviews.isLoading || reminders.isLoading) {
    return <Skeleton className="h-[640px] w-full rounded-xl" />;
  }

  return (
    <div className="space-y-3">
      <ul className="flex flex-wrap gap-3 text-xs text-muted-foreground" aria-label="Legend">
        {LEGEND.map((l) => (
          <li key={l.kind} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: CALENDAR_COLORS[l.kind] }} aria-hidden />
            {l.label}
          </li>
        ))}
        <li className="ml-auto hidden sm:block">Drag events to reschedule</li>
      </ul>
      <div className="rounded-xl border bg-card p-2 shadow-sm sm:p-4">
        <FullCalendar
          key={isMobile ? 'm' : 'd'}
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView={isMobile ? 'timeGridDay' : 'dayGridMonth'}
          headerToolbar={
            isMobile
              ? { left: 'prev,next', center: 'title', right: 'dayGridMonth,timeGridDay' }
              : { left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay' }
          }
          buttonText={{ today: 'Today', month: 'Month', week: 'Week', day: 'Day' }}
          height={isMobile ? 'auto' : 680}
          events={events}
          editable
          eventStartEditable
          eventDurationEditable={false}
          dayMaxEvents={isMobile ? 2 : 3}
          nowIndicator
          eventDrop={onEventDrop}
          eventClick={onEventClick}
          eventTimeFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
          firstDay={1}
        />
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent>
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: CALENDAR_COLORS[selected.kind] }} aria-hidden />
                  {selected.title}
                </DialogTitle>
                <DialogDescription>
                  {selected.kind === 'deadline' || selected.kind === 'expected_response' ? formatDate(selected.start) : formatDateTime(selected.start)}
                </DialogDescription>
              </DialogHeader>
              {selected.description && <p className="text-sm">{selected.description}</p>}
              <DialogFooter>
                <Button variant="outline" onClick={() => setSelected(null)}>
                  Close
                </Button>
                {selected.applicationId && (
                  <Button onClick={() => navigate(ROUTES.application(selected.applicationId!))}>
                    <ExternalLink /> Open application
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
