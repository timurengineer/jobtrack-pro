import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ApplicationsOverTimeChart, WeeklyBarChart } from '@/components/analytics/ApplicationsOverTimeChart';
import { StatusDistributionChart } from '@/components/analytics/StatusDistributionChart';
import type { StatusCount, TimeSeriesPoint } from '@/types';

interface QuickStatsProps {
  week: TimeSeriesPoint[];
  timeline: TimeSeriesPoint[];
  status: StatusCount[];
}

export function QuickStats({ week, timeline, status }: QuickStatsProps) {
  const weekTotal = week.reduce((s, p) => s + p.count, 0);
  const monthTotal = timeline.reduce((s, p) => s + p.count, 0);
  return (
    <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>Applications this week</CardTitle>
          <CardDescription>{weekTotal} in the last 7 days</CardDescription>
        </CardHeader>
        <CardContent><WeeklyBarChart data={week} /></CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>By status</CardTitle>
          <CardDescription>Where your applications are right now</CardDescription>
        </CardHeader>
        <CardContent><StatusDistributionChart data={status} height={200} /></CardContent>
      </Card>
      <Card className="lg:col-span-2 2xl:col-span-1">
        <CardHeader>
          <CardTitle>Last 30 days</CardTitle>
          <CardDescription>{monthTotal} applications</CardDescription>
        </CardHeader>
        <CardContent><ApplicationsOverTimeChart data={timeline} height={200} /></CardContent>
      </Card>
    </div>
  );
}
