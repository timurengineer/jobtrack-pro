import { useState, type CSSProperties } from 'react';
import { cn, initials } from '@/lib/utils';

const PALETTE = ['#337EA9', '#9065B0', '#0F9F6E', '#D9730D', '#2A9D99', '#C14C8A', '#9F6B53', '#CB912F', '#D44C47'];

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
  const dims = size === 'sm' ? 'h-7 w-7 text-[11px]' : size === 'lg' ? 'h-14 w-14 text-lg' : 'h-9 w-9 text-sm';
  if (logoUrl && !failed) {
    return (
      <img
        src={logoUrl}
        alt={`${name} logo`}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={cn('shrink-0 rounded-md border bg-white object-contain p-0.5', dims, className)}
      />
    );
  }
  return (
    <div
      aria-hidden
      className={cn('tag shrink-0 justify-center !rounded-md !p-0 font-semibold', dims, className)}
      style={{ '--tag': colorFor(name) } as CSSProperties}
    >
      {initials(name)}
    </div>
  );
}
