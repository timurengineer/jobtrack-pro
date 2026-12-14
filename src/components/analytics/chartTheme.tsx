/** Shared Recharts styling that follows the light/dark CSS variables. */
export const AXIS = {
  stroke: 'hsl(var(--muted-foreground))',
  fontSize: 12,
  tickLine: false,
  axisLine: false,
} as const;

export const GRID = { stroke: 'hsl(var(--border))', strokeDasharray: '3 3', vertical: false } as const;

export const TOOLTIP = {
  contentStyle: {
    background: 'hsl(var(--popover))',
    border: '1px solid hsl(var(--border))',
    borderRadius: 8,
    color: 'hsl(var(--popover-foreground))',
    fontSize: 12,
    boxShadow: '0 4px 12px rgb(0 0 0 / 0.08)',
  },
  labelStyle: { color: 'hsl(var(--muted-foreground))', marginBottom: 4 },
  cursor: { fill: 'hsl(var(--muted))', opacity: 0.6 },
} as const;

export function ChartEmpty({ text = 'Not enough data yet', height = 240 }: { text?: string; height?: number }) {
  return (
    <div className="flex items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground" style={{ height }}>
      {text}
    </div>
  );
}
