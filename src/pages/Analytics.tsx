import { useMemo, useState } from 'react';
import { subDays } from 'date-fns';
import { FileDown, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/common/ErrorState';
import { ApplicationsOverTimeChart } from '@/components/analytics/ApplicationsOverTimeChart';
import { StatusDistributionChart } from '@/components/analytics/StatusDistributionChart';
import { SuccessRateGauge } from '@/components/analytics/SuccessRateGauge';
import { AverageResponseTimeChart } from '@/components/analytics/AverageResponseTimeChart';
import { TopCompaniesList } from '@/components/analytics/TopCompaniesList';
import { SalaryInsightsChart } from '@/components/analytics/SalaryInsightsChart';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useProfile } from '@/hooks/useProfile';
import { analyticsService } from '@/services/analytics.service';
import { exportApplicationsPDF } from '@/lib/export';
import { errorMessage } from '@/lib/errors';
import { APPLICATION_STATUSES, JOB_TYPES, JOB_TYPE_LABELS, PRIORITIES, PRIORITY_META, STATUS_META } from '@/lib/constants';
import { useT } from '@/lib/i18n';
import { toISODate } from '@/lib/utils';
import type { AnalyticsFilters, ApplicationStatus } from '@/types';

type Preset = '30' | '60' | '90' | 'custom';

function presetRange(days: number) {
  const now = new Date();
  return { dateFrom: toISODate(subDays(now, days - 1)), dateTo: toISODate(now) };
}

const INITIAL: AnalyticsFilters = { ...presetRange(30), statuses: [], location: '', jobTypes: [], priorities: [] };

function MultiSelect<T extends string>({ label, options, value, onChange }: { label: string; options: { value: T; label: string }[]; value: T[]; onChange: (v: T[]) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="w-full justify-between font-normal">
          <span className="truncate">{value.length ? `${label}: ${value.length}` : `All ${label.toLowerCase()}`}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="max-h-72 overflow-y-auto">
        {options.map((o) => (
          <DropdownMenuCheckboxItem
            key={o.value}
            checked={value.includes(o.value)}
            onSelect={(e) => e.preventDefault()}
            onCheckedChange={(c) => onChange(c ? [...value, o.value] : value.filter((v) => v !== o.value))}
          >
            {o.label}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function Analytics() {
  const t = useT();
  const [preset, setPreset] = useState<Preset>('30');
  const [filters, setFilters] = useState<AnalyticsFilters>(INITIAL);
  const [exporting, setExporting] = useState(false);
  const { data: profile } = useProfile();
  const stableFilters = useMemo(() => filters, [filters]);
  const a = useAnalytics(stableFilters);

  const set = <K extends keyof AnalyticsFilters>(k: K, v: AnalyticsFilters[K]) => setFilters((f) => ({ ...f, [k]: v }));

  const choosePreset = (p: Preset) => {
    setPreset(p);
    if (p !== 'custom') setFilters((f) => ({ ...f, ...presetRange(Number(p)) }));
  };

  const offers = a.applications.filter((x) => x.status === 'offer').length;
  const nonWishlist = a.applications.filter((x) => x.status !== 'wishlist').length;

  const exportPdf = async () => {
    setExporting(true);
    try {
      await exportApplicationsPDF(a.applications, {
        title: `Analytics summary · ${filters.dateFrom} → ${filters.dateTo}`,
        metrics: analyticsService.computeMetrics(a.applications, []),
        statusCounts: a.status,
        userName: profile?.full_name,
      });
      toast.success('Report downloaded');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="page-container">
      <PageHeader
        icon="📊"
        title={t('analytics.title')}
        description={t('analytics.subtitle')}
        actions={<Button variant="outline" onClick={exportPdf} loading={exporting} disabled={!a.applications.length}>{!exporting && <FileDown />} PDF summary</Button>}
      />

      <Card className="mb-6">
        <CardContent className="grid gap-3 pt-5 sm:grid-cols-2 lg:grid-cols-6">
          <div className="space-y-1.5">
            <Label htmlFor="a-preset" className="text-xs text-muted-foreground">Date range</Label>
            <Select value={preset} onValueChange={(v) => choosePreset(v as Preset)}>
              <SelectTrigger id="a-preset"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="60">Last 60 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
                <SelectItem value="custom">Custom range</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="a-from" className="text-xs text-muted-foreground">From</Label>
            <Input id="a-from" type="date" value={filters.dateFrom} max={filters.dateTo}
              onChange={(e) => { setPreset('custom'); if (e.target.value) set('dateFrom', e.target.value); }} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="a-to" className="text-xs text-muted-foreground">To</Label>
            <Input id="a-to" type="date" value={filters.dateTo} min={filters.dateFrom}
              onChange={(e) => { setPreset('custom'); if (e.target.value) set('dateTo', e.target.value); }} />
          </div>
          <div className="space-y-1.5">
            <span className="text-xs text-muted-foreground">Status</span>
            <MultiSelect label="Statuses" value={filters.statuses} onChange={(v) => set('statuses', v as ApplicationStatus[])}
              options={APPLICATION_STATUSES.map((s) => ({ value: s, label: STATUS_META[s].label }))} />
          </div>
          <div className="space-y-1.5">
            <span className="text-xs text-muted-foreground">Job type / priority</span>
            <div className="grid grid-cols-2 gap-2">
              <MultiSelect label="Types" value={filters.jobTypes} onChange={(v) => set('jobTypes', v)} options={JOB_TYPES.map((j) => ({ value: j, label: JOB_TYPE_LABELS[j] }))} />
              <MultiSelect label="Priority" value={filters.priorities} onChange={(v) => set('priorities', v)} options={PRIORITIES.map((p) => ({ value: p, label: PRIORITY_META[p].label }))} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="a-loc" className="text-xs text-muted-foreground">Location</Label>
            <div className="flex gap-2">
              <Input id="a-loc" placeholder="Remote, Berlin…" value={filters.location} onChange={(e) => set('location', e.target.value)} />
              <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0" onClick={() => { setPreset('30'); setFilters(INITIAL); }} aria-label="Reset filters">
                <RotateCcw />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {a.error ? (
        <ErrorState error={a.error} onRetry={a.refetch} />
      ) : a.isLoading ? (
        <div className="grid gap-4 lg:grid-cols-2">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-lg" />)}</div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Applications over time</CardTitle>
              <CardDescription>{a.applications.length} applications from {filters.dateFrom} to {filters.dateTo}</CardDescription>
            </CardHeader>
            <CardContent><ApplicationsOverTimeChart data={a.overTime} /></CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Success rate</CardTitle>
              <CardDescription>Offers ÷ non-wishlist applications</CardDescription>
            </CardHeader>
            <CardContent><SuccessRateGauge rate={a.successRate} offers={offers} nonWishlist={nonWishlist} /></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Status distribution</CardTitle></CardHeader>
            <CardContent><StatusDistributionChart data={a.status} height={220} /></CardContent>
          </Card>
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Average response time</CardTitle>
              <CardDescription>Days from applied date to the first response, by response type</CardDescription>
            </CardHeader>
            <CardContent><AverageResponseTimeChart buckets={a.responseTime.buckets} overall={a.responseTime.overall} /></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Top companies</CardTitle><CardDescription>Most applications</CardDescription></CardHeader>
            <CardContent><TopCompaniesList companies={a.topCompanies} /></CardContent>
          </Card>
          <Card className="lg:col-span-2">
            <CardHeader><CardTitle>Salary insights</CardTitle></CardHeader>
            <CardContent><SalaryInsightsChart stats={a.salary} /></CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
