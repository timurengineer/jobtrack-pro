import { useState } from 'react';
import { cn, initials } from '@/lib/utils';

const PALETTE = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#06B6D4', '#EC4899', '#6366F1', '#14B8A6'];

function colorFor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

interface CompanyLogoProps {
  name: string;
  logoUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function CompanyLogo({ name, logoUrl, size = 'md', className }: CompanyLogoProps) {
  const [failed, setFailed] = useState(false);
  const dims = size === 'sm' ? 'h-8 w-8 text-xs' : size === 'lg' ? 'h-14 w-14 text-lg' : 'h-10 w-10 text-sm';
  if (logoUrl && !failed) {
    return (
      <img
        src={logoUrl}
        alt={`${name} logo`}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={cn('shrink-0 rounded-lg border bg-white object-contain p-0.5', dims, className)}
      />
    );
  }
  return (
    <div
      aria-hidden
      className={cn('flex shrink-0 items-center justify-center rounded-lg font-semibold text-white', dims, className)}
      style={{ backgroundColor: colorFor(name) }}
    >
      {initials(name)}
    </div>
  );
}
