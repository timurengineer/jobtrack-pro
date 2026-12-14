import { Briefcase } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className, collapsed }: { className?: string; collapsed?: boolean }) {
  return (
    <div className={cn('flex items-center gap-2 font-bold', className)}>
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-brand-violet text-white shadow-sm">
        <Briefcase className="h-4 w-4" aria-hidden />
      </div>
      {!collapsed && (
        <span className="text-lg tracking-tight">
          JobTrack <span className="text-primary">Pro</span>
        </span>
      )}
    </div>
  );
}
