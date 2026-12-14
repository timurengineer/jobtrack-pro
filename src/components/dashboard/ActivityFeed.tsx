import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRightLeft,
  Bell,
  CalendarCheck,
  CalendarX,
  FilePlus,
  FileX,
  NotebookPen,
  Pencil,
  PlusCircle,
  Trash2,
  UserMinus,
  UserPlus,
  type LucideIcon,
} from 'lucide-react';
import { ACTIVITY_LABELS, INTERVIEW_TYPE_LABELS, ROUTES, STATUS_META } from '@/lib/constants';
import { formatDateTime, timeAgo } from '@/lib/utils';
import type { ActivityLog, Application, ApplicationStatus, InterviewType } from '@/types';

const ICONS: Record<string, { icon: LucideIcon; color: string }> = {
  application_created: { icon: PlusCircle, color: '#3B82F6' },
  application_updated: { icon: Pencil, color: '#6B7280' },
  status_changed: { icon: ArrowRightLeft, color: '#8B5CF6' },
  application_deleted: { icon: Trash2, color: '#EF4444' },
  contact_added: { icon: UserPlus, color: '#10B981' },
  contact_updated: { icon: UserPlus, color: '#6B7280' },
  contact_deleted: { icon: UserMinus, color: '#EF4444' },
  document_uploaded: { icon: FilePlus, color: '#06B6D4' },
  document_deleted: { icon: FileX, color: '#EF4444' },
  interview_scheduled: { icon: CalendarCheck, color: '#8B5CF6' },
  interview_rescheduled: { icon: CalendarCheck, color: '#F59E0B' },
  interview_updated: { icon: CalendarCheck, color: '#6B7280' },
  interview_deleted: { icon: CalendarX, color: '#EF4444' },
  reminder_created: { icon: Bell, color: '#F59E0B' },
  reminder_sent: { icon: Bell, color: '#10B981' },
  notes_updated: { icon: NotebookPen, color: '#6B7280' },
};

type Data = Record<string, unknown>;

export function describeActivity(log: ActivityLog): string {
  const d = (log.action_data ?? {}) as Data;
  switch (log.action_type) {
    case 'status_changed': {
      const from = STATUS_META[d.from as ApplicationStatus]?.label ?? String(d.from ?? '');
      const to = STATUS_META[d.to as ApplicationStatus]?.label ?? String(d.to ?? '');
      return `${from} → ${to}`;
    }
    case 'application_created':
    case 'application_deleted':
      return [d.company_name, d.position].filter(Boolean).join(' — ');
    case 'application_updated':
      return Array.isArray(d.fields) ? `Changed ${(d.fields as string[]).map((f) => f.replace(/_/g, ' ')).join(', ')}` : '';
    case 'contact_added':
    case 'contact_updated':
    case 'contact_deleted':
      return String(d.name ?? '');
    case 'document_uploaded':
    case 'document_deleted':
      return String(d.file_name ?? '');
    case 'interview_scheduled':
    case 'interview_updated':
    case 'interview_deleted':
      return [INTERVIEW_TYPE_LABELS[d.interview_type as InterviewType], d.interview_date ? formatDateTime(String(d.interview_date)) : null].filter(Boolean).join(' · ');
    case 'interview_rescheduled':
      return `Moved to ${formatDateTime(String(d.to ?? ''))}`;
    case 'reminder_created':
      return d.reminder_date ? `For ${formatDateTime(String(d.reminder_date))}` : '';
    default:
      return '';
  }
}

interface ActivityFeedProps {
  items: ActivityLog[];
  applications?: Application[];
  emptyText?: string;
}

/** Vertical timeline of activity_log entries. */
export function ActivityFeed({ items, applications, emptyText = 'No activity yet' }: ActivityFeedProps) {
  if (!items.length) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-muted-foreground">
        <Activity className="h-6 w-6" aria-hidden /> {emptyText}
      </div>
    );
  }
  const byId = new Map((applications ?? []).map((a) => [a.id, a]));

  return (
    <ol className="relative space-y-4 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-border" aria-label="Activity timeline">
      {items.map((log) => {
        const { icon: Icon, color } = ICONS[log.action_type] ?? { icon: Activity, color: '#6B7280' };
        const app = log.application_id ? byId.get(log.application_id) : undefined;
        const detail = describeActivity(log);
        return (
          <li key={log.id} className="relative flex gap-3">
            <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-background" style={{ backgroundColor: `${color}26`, color }}>
              <Icon className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-sm">
                <span className="font-medium">{ACTIVITY_LABELS[log.action_type] ?? log.action_type.replace(/_/g, ' ')}</span>
                {app && (
                  <>
                    {' · '}
                    <Link to={ROUTES.application(app.id)} className="text-primary hover:underline">{app.company_name}</Link>
                  </>
                )}
              </p>
              {detail && <p className="truncate text-xs text-muted-foreground">{detail}</p>}
              <time className="text-[11px] text-muted-foreground" dateTime={log.created_at} title={formatDateTime(log.created_at)}>
                {timeAgo(log.created_at)}
              </time>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
