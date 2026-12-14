import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  CalendarClock,
  Clock,
  DollarSign,
  ExternalLink,
  FileText,
  Globe,
  Info,
  MapPin,
  NotebookPen,
  Pencil,
  Trash2,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { CompanyLogo } from '@/components/common/CompanyLogo';
import { PriorityBadge, StatusBadge } from '@/components/common/Badges';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { ContactList } from '@/components/contacts/ContactList';
import { DocumentList } from '@/components/documents/DocumentList';
import { InterviewList } from '@/components/interviews/InterviewList';
import { ReminderList } from '@/components/reminders/ReminderList';
import { RichTextNotes } from '@/components/notes/RichTextNotes';
import { RichTextView } from '@/components/notes/RichTextEditor';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';
import { useActivity, useDeleteApplication, useUpdateApplicationStatus } from '@/hooks/useApplications';
import { useContacts } from '@/hooks/useContacts';
import { useDocuments } from '@/hooks/useDocuments';
import { useInterviews } from '@/hooks/useInterviews';
import { useApplicationFormStore } from '@/store/applicationFormStore';
import { APPLICATION_STATUSES, JOB_TYPE_LABELS, LOCATION_TYPE_LABELS, ROUTES, STATUS_META } from '@/lib/constants';
import { daysBetween, formatDate, formatSalaryRange, timeAgo, toDate } from '@/lib/utils';
import type { Application, ApplicationStatus } from '@/types';

const TABS = ['overview', 'contacts', 'documents', 'notes', 'interviews'] as const;
type Tab = (typeof TABS)[number];

export function ApplicationDetail({ application: a }: { application: Application }) {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = (TABS as readonly string[]).includes(params.get('tab') ?? '') ? (params.get('tab') as Tab) : 'overview';
  const openEdit = useApplicationFormStore((s) => s.openEdit);
  const del = useDeleteApplication();
  const updateStatus = useUpdateApplicationStatus();
  const [confirm, setConfirm] = useState(false);

  const activity = useActivity(a.id, 100);
  const contacts = useContacts(a.id);
  const documents = useDocuments(a.id);
  const interviews = useInterviews(a.id);

  const statusTimeline = (activity.data ?? []).filter((l) => l.action_type === 'status_changed' || l.action_type === 'application_created').slice().reverse();
  const applied = toDate(a.applied_date);

  return (
    <div className="page-container space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <Button variant="ghost" size="sm" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate(ROUTES.applications))} className="-ml-2">
          <ArrowLeft /> Back
        </Button>
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <CompanyLogo name={a.company_name} logoUrl={a.company_logo_url} size="lg" />
            <div className="min-w-0 space-y-1.5">
              <h1 className="truncate text-2xl font-bold tracking-tight sm:text-3xl">{a.company_name}</h1>
              <p className="truncate text-muted-foreground">{a.position}</p>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={a.status} />
                <PriorityBadge priority={a.priority} />
                {a.is_archived && <span className="rounded-md bg-muted px-2 py-0.5 text-xs">Archived</span>}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select value={a.status} onValueChange={(v) => updateStatus.mutate({ app: a, status: v as ApplicationStatus })}>
              <SelectTrigger className="w-[190px]" aria-label="Change status"><SelectValue /></SelectTrigger>
              <SelectContent>
                {APPLICATION_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    <span className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: STATUS_META[s].color }} aria-hidden />
                      {STATUS_META[s].label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={() => openEdit(a)}><Pencil /> Edit</Button>
            <Button variant="outline" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => setConfirm(true)}><Trash2 /> Delete</Button>
          </div>
        </div>
      </div>

      <Tabs value={tab} onValueChange={(v) => setParams((p) => { p.set('tab', v); return p; }, { replace: true })}>
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="overview"><Info /> Overview</TabsTrigger>
          <TabsTrigger value="contacts"><Users /> Contacts {contacts.data ? `(${contacts.data.length})` : ''}</TabsTrigger>
          <TabsTrigger value="documents"><FileText /> Documents {documents.data ? `(${documents.data.length})` : ''}</TabsTrigger>
          <TabsTrigger value="notes"><NotebookPen /> Notes</TabsTrigger>
          <TabsTrigger value="interviews"><CalendarClock /> Interviews {interviews.data ? `(${interviews.data.length})` : ''}</TabsTrigger>
        </TabsList>

        <div className="mt-4 grid gap-6 xl:grid-cols-3">
          <div className="min-w-0 space-y-6 xl:col-span-2">
            <TabsContent value="overview" className="mt-0 space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <QuickStat label="Days since applied" value={applied ? String(Math.max(0, daysBetween(applied, new Date()))) : '—'} />
                <QuickStat label="Interviews" value={String(interviews.data?.length ?? '…')} />
                <QuickStat label="Contacts" value={String(contacts.data?.length ?? '…')} />
                <QuickStat label="Documents" value={String(documents.data?.length ?? '…')} />
              </div>

              <Card>
                <CardHeader><CardTitle>Details</CardTitle></CardHeader>
                <CardContent>
                  <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                    <Detail icon={DollarSign} label="Salary" value={formatSalaryRange(a.salary_min, a.salary_max, a.salary_currency, a.salary_period)} />
                    <Detail icon={MapPin} label="Location" value={[a.location, a.location_type ? LOCATION_TYPE_LABELS[a.location_type] : null].filter(Boolean).join(' · ') || '—'} />
                    <Detail icon={Briefcase} label="Job type" value={a.job_type ? JOB_TYPE_LABELS[a.job_type] : '—'} />
                    <Detail icon={Clock} label="Applied date" value={formatDate(a.applied_date)} />
                    <Detail icon={CalendarClock} label="Deadline" value={formatDate(a.job_deadline)} />
                    <Detail icon={CalendarClock} label="Expected response" value={formatDate(a.expected_response_date)} />
                    <Detail icon={ExternalLink} label="Job posting" value={a.job_url ? <ExtLink href={a.job_url} /> : '—'} />
                    <Detail icon={Globe} label="Company website" value={a.company_website ? <ExtLink href={a.company_website} /> : '—'} />
                  </dl>
                  {!!a.required_skills?.length && (
                    <div className="mt-6">
                      <p className="mb-2 text-xs font-medium uppercase text-muted-foreground">Required skills</p>
                      <div className="flex flex-wrap gap-1.5">
                        {a.required_skills.map((s) => (
                          <span key={s} className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  <p className="mt-6 text-xs text-muted-foreground">Created {formatDate(a.created_at)} · Updated {timeAgo(a.updated_at)}</p>
                </CardContent>
              </Card>

              {a.job_description && (
                <Card>
                  <CardHeader><CardTitle>Job description</CardTitle></CardHeader>
                  <CardContent><RichTextView html={a.job_description} /></CardContent>
                </Card>
              )}

              <Card>
                <CardHeader><CardTitle>Status timeline</CardTitle></CardHeader>
                <CardContent>
                  {activity.isLoading ? (
                    <Skeleton className="h-16" />
                  ) : statusTimeline.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No status changes recorded yet.</p>
                  ) : (
                    <ol className="flex flex-wrap items-center gap-2" aria-label="Status history">
                      {statusTimeline.map((l, i) => {
                        const d = (l.action_data ?? {}) as { to?: ApplicationStatus; status?: ApplicationStatus };
                        const s = d.to ?? d.status ?? 'wishlist';
                        return (
                          <li key={l.id} className="flex items-center gap-2">
                            {i > 0 && <span className="text-muted-foreground" aria-hidden>→</span>}
                            <span className="flex flex-col items-start">
                              <StatusBadge status={s} />
                              <span className="mt-0.5 text-[11px] text-muted-foreground">{formatDate(l.created_at)}</span>
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="contacts" className="mt-0"><ContactList applicationId={a.id} /></TabsContent>
            <TabsContent value="documents" className="mt-0"><DocumentList applicationId={a.id} /></TabsContent>
            <TabsContent value="notes" className="mt-0"><RichTextNotes application={a} /></TabsContent>
            <TabsContent value="interviews" className="mt-0"><InterviewList applicationId={a.id} /></TabsContent>
          </div>

          <aside className="space-y-6">
            <ReminderList applicationId={a.id} />
            <Card>
              <CardHeader><CardTitle>Activity log</CardTitle></CardHeader>
              <CardContent className="max-h-[520px] overflow-y-auto">
                {activity.isLoading ? <Skeleton className="h-40" /> : <ActivityFeed items={activity.data ?? []} />}
              </CardContent>
            </Card>
          </aside>
        </div>
      </Tabs>

      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Delete application?"
        description={`This permanently deletes ${a.company_name} — ${a.position} and all its contacts, documents, interviews and reminders.`}
        confirmLabel="Delete"
        onConfirm={async () => {
          await del.mutateAsync([a.id]);
          navigate(ROUTES.applications, { replace: true });
        }}
      />
    </div>
  );
}

function QuickStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}

function Detail({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="truncate text-sm font-medium">{value}</dd>
      </div>
    </div>
  );
}

function ExtLink({ href }: { href: string }) {
  let host = href;
  try {
    host = new URL(href).hostname.replace(/^www\./, '');
  } catch {
    /* keep raw */
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
      {host} <ExternalLink className="h-3 w-3" aria-hidden />
    </a>
  );
}
