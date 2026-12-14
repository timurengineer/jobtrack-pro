import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from 'recharts';

interface Props {
  rate: number;
  offers: number;
  nonWishlist: number;
}

/** offer / non-wishlist applications * 100 */
export function SuccessRateGauge({ rate, offers, nonWishlist }: Props) {
  const value = Math.round(rate * 10) / 10;
  const color = value >= 20 ? '#10B981' : value >= 5 ? '#F59E0B' : '#3B82F6';
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-48 w-full max-w-[260px]" role="img" aria-label={`Success rate ${value}%`}>
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart innerRadius="75%" outerRadius="100%" data={[{ value }]} startAngle={210} endAngle={-30}>
            <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
            <RadialBar dataKey="value" cornerRadius={10} fill={color} background={{ fill: 'hsl(var(--muted))' }} />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold tabular-nums">{value}%</span>
          <span className="text-xs text-muted-foreground">success rate</span>
        </div>
      </div>
      <p className="text-center text-sm text-muted-foreground">
        {offers} offer{offers === 1 ? '' : 's'} out of {nonWishlist} submitted application{nonWishlist === 1 ? '' : 's'}
      </p>
    </div>
  );
}
