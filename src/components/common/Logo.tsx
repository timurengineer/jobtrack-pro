import { Briefcase } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className, collapsed }: { className?: string; collapsed?: boolean }) {
  return (
    <div className={cn('flex items-center gap-2 font-semibold', className)}>
      <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <Briefcase className="h-4 w-4" strokeWidth={2.25} aria-hidden />
      </div>
      {!collapsed && (
        <span className="text-[15px] tracking-tight">
          JobTrack <span className="font-normal text-muted-foreground">Pro</span>
        </span>
      )}
    </div>
  );
}
