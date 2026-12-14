import { Briefcase, CalendarCheck, Plus, Target, Trophy, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/common/ErrorState';
import { EmptyState } from '@/components/common/EmptyState';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { QuickStats } from '@/components/dashboard/QuickStats';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';
import { UpcomingInterviews } from '@/components/dashboard/UpcomingInterviews';
import { FollowUpAlerts } from '@/components/dashboard/FollowUpAlerts';
import { ExportMenu } from '@/components/applications/ExportMenu';
import { useDashboardData } from '@/hooks/useAnalytics';
import { useActivity } from '@/hooks/useApplications';
import { useAllInterviews } from '@/hooks/useInterviews';
import { useAllReminders } from '@/hooks/useReminders';
import { useProfile } from '@/hooks/useProfile';
import { useApplicationFormStore } from '@/store/applicationFormStore';
import { useT } from '@/lib/i18n';

export default function Dashboard() {
  const t = useT();
  const { data: profile } = useProfile();
  const dash = useDashboardData();
  const activity = useActivity(undefined, 15);
  const interviews = useAllInterviews();
  const reminders = useAllReminders();
  const openCreate = useApplicationFormStore((s) => s.openCreate);

  const firstName = profile?.full_name?.split(' ')[0];
  const nonWishlist = dash.applications.filter((a) => a.status !== 'wishlist').length;

  return (
    <div className="page-container">
      <PageHeader
        icon="👋"
        title={firstName ? `${t('dashboard.welcome')}, ${firstName}` : t('dashboard.title')}
        description={t('dashboard.subtitle')}
        actions={
          <>
            <ExportMenu applications={dash.applications} label="Report" />
            <Button onClick={() => openCreate()}><Plus /> {t('nav.new')}</Button>
          </>
        }
      />

      {dash.error ? (
        <ErrorState error={dash.error} onRetry={dash.refetch} />
      ) : (
        <div className="space-y-6">
          <section aria-label="Key metrics" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
            <MetricCard label={t('metric.total')} value={dash.metrics.total} icon={Briefcase} color="#337EA9" loading={dash.isLoading} />
            <MetricCard label={t('metric.active')} value={dash.metrics.active} icon={Zap} color="#2A9D99" loading={dash.isLoading} hint="Applied through final interview" />
            <MetricCard label={t('metric.interviews')} value={dash.metrics.interviewsScheduled} icon={CalendarCheck} color="#9065B0" loading={dash.isLoading} hint="Upcoming" />
            <MetricCard label={t('metric.offers')} value={dash.metrics.offers} icon={Trophy} color="#0F9F6E" loading={dash.isLoading} />
            <MetricCard label={t('metric.success')} value={`${dash.metrics.successRate.toFixed(1)}%`} icon={Target} color="#D9730D" loading={dash.isLoading} hint={`${dash.metrics.offers} / ${nonWishlist} submitted`} />
          </section>

          {!dash.isLoading && dash.applications.length === 0 ? (
            <Card>
              <CardContent className="pt-5">
                <EmptyState
                  icon={Briefcase}
                  title="Start tracking your job search"
                  description="Add your first application — even a wishlist company counts. Charts and insights appear as you go."
                  action={<Button onClick={() => openCreate()}><Plus /> Add your first application</Button>}
                />
              </CardContent>
            </Card>
          ) : dash.isLoading ? (
            <div className="grid gap-4 lg:grid-cols-3">
              {[0, 1, 2].map((i) => <Skeleton key={i} className="h-72 rounded-lg" />)}
            </div>
          ) : (
            <QuickStats week={dash.week} timeline={dash.timeline} status={dash.status} />
          )}

          <div className="grid gap-4 lg:grid-cols-3">
            <UpcomingInterviews interviews={interviews.data ?? []} loading={interviews.isLoading} />
            <FollowUpAlerts reminders={reminders.data ?? []} noResponse={dash.noResponse} loading={reminders.isLoading || dash.isLoading} />
            <Card>
              <CardHeader><CardTitle>Recent activity</CardTitle></CardHeader>
              <CardContent className="max-h-[420px] overflow-y-auto">
                {activity.isLoading ? (
                  <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-10" />)}</div>
                ) : activity.error ? (
                  <ErrorState error={activity.error} onRetry={() => activity.refetch()} />
                ) : (
                  <ActivityFeed items={activity.data ?? []} applications={dash.applications} />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
