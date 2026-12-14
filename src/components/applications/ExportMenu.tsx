import { useState } from 'react';
import { Download, FileSpreadsheet, FileText, Sheet } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { exportApplicationsCSV, exportApplicationsExcel, exportApplicationsPDF } from '@/lib/export';
import { analyticsService } from '@/services/analytics.service';
import { errorMessage } from '@/lib/errors';
import type { Application } from '@/types';

interface ExportMenuProps {
  applications: Application[];
  label?: string;
  scope?: string;
  size?: 'default' | 'sm';
  variant?: 'outline' | 'ghost';
}

/** CSV / Excel / PDF export for any list of applications (all, filtered or selected). */
export function ExportMenu({ applications, label = 'Export', scope, size = 'default', variant = 'outline' }: ExportMenuProps) {
  const [busy, setBusy] = useState(false);

  const run = async (kind: 'csv' | 'xlsx' | 'pdf') => {
    if (!applications.length) {
      toast.error('Nothing to export');
      return;
    }
    setBusy(true);
    try {
      if (kind === 'csv') exportApplicationsCSV(applications);
      if (kind === 'xlsx') await exportApplicationsExcel(applications);
      if (kind === 'pdf') {
        await exportApplicationsPDF(applications, {
          metrics: analyticsService.computeMetrics(applications, []),
          statusCounts: analyticsService.statusDistribution(applications),
        });
      }
      toast.success(`Exported ${applications.length} application(s)`);
    } catch (err) {
      toast.error(`Export failed: ${errorMessage(err)}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} size={size} loading={busy}>
          {!busy && <Download />} {label}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{scope ?? `${applications.length} application(s)`}</DropdownMenuLabel>
        <DropdownMenuItem onSelect={() => run('csv')}>
          <FileText /> CSV
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => run('xlsx')}>
          <FileSpreadsheet /> Excel (.xlsx)
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => run('pdf')}>
          <Sheet /> PDF report
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
