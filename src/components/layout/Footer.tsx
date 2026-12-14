import { APP_NAME } from '@/lib/constants';

export function Footer() {
  return (
    <footer className="hidden border-t px-6 py-4 text-xs text-muted-foreground lg:block">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between">
        <span>© {new Date().getFullYear()} {APP_NAME}</span>
        <span>Built with React, Supabase & Tailwind CSS</span>
      </div>
    </footer>
  );
}
