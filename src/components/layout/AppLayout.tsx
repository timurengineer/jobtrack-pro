import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { MobileNav } from './MobileNav';
import { GlobalSearch, useSearchShortcut } from './GlobalSearch';
import { PageSkeleton } from '@/components/common/PageSkeleton';
import { ApplicationFormDialog } from '@/components/applications/ApplicationForm';
import { useRealtime } from '@/hooks/useRealtime';
import { useThemeSync } from '@/hooks/useTheme';
import { useApplicationFormStore } from '@/store/applicationFormStore';

export function AppLayout() {
  useRealtime();
  useThemeSync();
  useSearchShortcut();
  const openCreate = useApplicationFormStore((s) => s.openCreate);

  return (
    <div className="flex min-h-dvh bg-background">
      <a href="#main" className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <Sidebar onAddApplication={() => openCreate()} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar />
        <main id="main" className="flex-1 pb-20 lg:pb-0" tabIndex={-1}>
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <MobileNav onAddApplication={() => openCreate()} />
      <GlobalSearch />
      <ApplicationFormDialog />
    </div>
  );
}
