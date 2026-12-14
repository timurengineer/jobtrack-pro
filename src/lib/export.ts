import type { Application } from '@/types';
import type { DashboardMetrics, StatusCount } from '@/types/analytics';
import { JOB_TYPE_LABELS, LOCATION_TYPE_LABELS, PRIORITY_META, STATUS_META } from './constants';
import { downloadBlob, formatDate, formatSalaryRange, stripHtml, todayISO } from './utils';

export interface ExportRow {
  Company: string;
  Position: string;
  Status: string;
  Priority: string;
  'Salary Min': number | '';
  'Salary Max': number | '';
  Currency: string;
  Location: string;
  'Job Type': string;
  'Applied Date': string;
  Deadline: string;
  'Expected Response Date': string;
  Notes: string;
}

export function toExportRows(apps: Application[]): ExportRow[] {
  return apps.map((a) => ({
    Company: a.company_name,
    Position: a.position,
    Status: STATUS_META[a.status].label,
    Priority: PRIORITY_META[a.priority].label,
    'Salary Min': a.salary_min ?? '',
    'Salary Max': a.salary_max ?? '',
    Currency: a.salary_currency ?? '',
    Location: [a.location, a.location_type ? LOCATION_TYPE_LABELS[a.location_type] : ''].filter(Boolean).join(' · '),
    'Job Type': a.job_type ? JOB_TYPE_LABELS[a.job_type] : '',
    'Applied Date': a.applied_date ?? '',
    Deadline: a.job_deadline ?? '',
    'Expected Response Date': a.expected_response_date ?? '',
    Notes: stripHtml(a.notes),
  }));
}

function csvEscape(value: unknown): string {
  let s = value == null ? '' : String(value);
  // Prevent CSV/formula injection in spreadsheet apps
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCSV(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const lines = [headers.map(csvEscape).join(',')];
  for (const row of rows) lines.push(headers.map((h) => csvEscape(row[h])).join(','));
  return lines.join('\r\n');
}

export function exportApplicationsCSV(apps: Application[], fileName = `applications-${todayISO()}.csv`) {
  const csv = toCSV(toExportRows(apps) as unknown as Record<string, unknown>[]);
  downloadBlob(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }), fileName);
}

export async function exportApplicationsExcel(apps: Application[], fileName = `applications-${todayISO()}.xlsx`) {
  const XLSX = await import('xlsx');
  const rows = toExportRows(apps);
  const sheet = XLSX.utils.json_to_sheet(rows);
  sheet['!cols'] = [
    { wch: 22 }, { wch: 28 }, { wch: 20 }, { wch: 10 }, { wch: 12 }, { wch: 12 }, { wch: 9 },
    { wch: 24 }, { wch: 12 }, { wch: 13 }, { wch: 12 }, { wch: 20 }, { wch: 50 },
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, sheet, 'Applications');

  const summary = Object.values(STATUS_META).map((m, i) => ({
    Status: m.label,
    Count: apps.filter((a) => STATUS_META[a.status].order === i).length,
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summary), 'Summary');
  XLSX.writeFile(wb, fileName);
}

export interface PdfReportOptions {
  title?: string;
  metrics?: DashboardMetrics;
  statusCounts?: StatusCount[];
  userName?: string | null;
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export async function exportApplicationsPDF(apps: Application[], opts: PdfReportOptions = {}) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const primary = hexToRgb('#3B82F6');

  // Header band
  doc.setFillColor(...primary);
  doc.rect(0, 0, pageWidth, 64, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(opts.title ?? 'JobTrack Pro — Application Report', 32, 40);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Generated ${formatDate(new Date(), 'PPpp')}${opts.userName ? ` · ${opts.userName}` : ''}`, pageWidth - 32, 40, {
    align: 'right',
  });

  let y = 92;
  doc.setTextColor(17, 24, 39);

  // Metric tiles
  if (opts.metrics) {
    const tiles: [string, string][] = [
      ['Total', String(opts.metrics.total)],
      ['Active', String(opts.metrics.active)],
      ['Interviews', String(opts.metrics.interviewsScheduled)],
      ['Offers', String(opts.metrics.offers)],
      ['Success rate', `${opts.metrics.successRate.toFixed(1)}%`],
    ];
    const w = (pageWidth - 64 - 4 * 12) / 5;
    tiles.forEach(([label, value], i) => {
      const x = 32 + i * (w + 12);
      doc.setFillColor(243, 244, 246);
      doc.roundedRect(x, y, w, 56, 6, 6, 'F');
      doc.setFontSize(9);
      doc.setTextColor(107, 114, 128);
      doc.text(label.toUpperCase(), x + 12, y + 20);
      doc.setFontSize(18);
      doc.setTextColor(17, 24, 39);
      doc.setFont('helvetica', 'bold');
      doc.text(value, x + 12, y + 44);
      doc.setFont('helvetica', 'normal');
    });
    y += 80;
  }

  // Status breakdown bars
  if (opts.statusCounts && opts.statusCounts.length) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Status distribution', 32, y);
    doc.setFont('helvetica', 'normal');
    y += 12;
    const max = Math.max(1, ...opts.statusCounts.map((s) => s.count));
    const barMax = pageWidth - 64 - 160;
    for (const s of opts.statusCounts) {
      doc.setFontSize(9);
      doc.setTextColor(55, 65, 81);
      doc.text(s.label, 32, y + 9);
      doc.setFillColor(...hexToRgb(s.color));
      doc.roundedRect(150, y, Math.max(2, (s.count / max) * barMax), 11, 2, 2, 'F');
      doc.text(String(s.count), 156 + (s.count / max) * barMax, y + 9);
      y += 16;
    }
    y += 12;
  }

  autoTable(doc, {
    startY: y,
    head: [['Company', 'Position', 'Status', 'Priority', 'Salary', 'Location', 'Applied', 'Deadline']],
    body: apps.map((a) => [
      a.company_name,
      a.position,
      STATUS_META[a.status].label,
      PRIORITY_META[a.priority].label,
      formatSalaryRange(a.salary_min, a.salary_max, a.salary_currency, a.salary_period),
      a.location ?? '—',
      formatDate(a.applied_date),
      formatDate(a.job_deadline),
    ]),
    styles: { fontSize: 8.5, cellPadding: 5, textColor: [17, 24, 39] },
    headStyles: { fillColor: primary, textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [249, 250, 251] },
    margin: { left: 32, right: 32 },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 2) {
        const meta = Object.values(STATUS_META).find((m) => m.label === data.cell.raw);
        if (meta) data.cell.styles.textColor = hexToRgb(meta.color);
      }
    },
    didDrawPage: () => {
      const h = doc.internal.pageSize.getHeight();
      doc.setFontSize(8);
      doc.setTextColor(156, 163, 175);
      doc.text(`Page ${doc.getNumberOfPages()}`, pageWidth - 32, h - 16, { align: 'right' });
      doc.text('JobTrack Pro', 32, h - 16);
    },
  });

  doc.save(`jobtrack-report-${todayISO()}.pdf`);
}

export function exportJSON(data: unknown, fileName: string) {
  downloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), fileName);
}
