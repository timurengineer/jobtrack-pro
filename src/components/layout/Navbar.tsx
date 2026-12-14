import { Link, useLocation, useMatch } from 'react-router-dom';
import { ChevronRight, Menu, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { NotificationBell } from '@/components/notifications/NotificationBell';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useApplications } from '@/hooks/useApplications';
import { useUIStore } from '@/store/uiStore';
import { useT } from '@/lib/i18n';
import { initials } from '@/lib/utils';
import { NAV_ITEMS } from './navItems';
import { AccountMenu, useThemeCycle } from './Sidebar';

/** Breadcrumb trail built from the current route, e.g. Applications › Stripe. */
function Breadcrumbs() {
  const { pathname } = useLocation();
  const detail = useMatch('/applications/:id');
  const { data: apps } = useApplications();
  const t = useT();
  const section = NAV_ITEMS.find((n) => pathname === n.to || pathname.startsWith(`${n.to}/`));
  const app = detail ? apps?.find((a) => a.id === detail.params.id) : undefined;
  if (!section) return null;
  const Icon = section.icon;

  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-0.5 text-sm">
      <Link to={section.to} className="flex min-w-0 items-center gap-1.5 rounded-md px-1.5 py-1 text-foreground/80 hover:bg-accent">
        <Icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
        <span className="truncate">{t(section.labelKey)}</span>
      </Link>
      {detail && (
        <>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" aria-hidden />
          <span className="truncate rounded-md px-1.5 py-1 text-foreground" aria-current="page">
            {app?.company_name ?? '…'}
          </span>
        </>
      )}
    </nav>
  );
}

export function Navbar() {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const setMobileNavOpen = useUIStore((s) => s.setMobileNavOpen);
  const setSearchOpen = useUIStore((s) => s.setSearchOpen);
  const { theme, Icon: ThemeIcon, next, cycle } = useThemeCycle();
  const name = profile?.full_name || user?.email || 'User';

  return (
    <header className="sticky top-0 z-30 flex h-12 items-center gap-2 bg-background/90 px-2 backdrop-blur sm:px-3">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileNavOpen(true)} aria-label="Open menu">
        <Menu className="!size-[18px]" />
      </Button>

      <Breadcrumbs />

      <div className="ml-auto flex items-center gap-0.5">
        <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSearchOpen(true)} aria-label="Search">
          <Search className="!size-[18px]" />
        </Button>
        <Button variant="ghost" size="icon" onClick={cycle} aria-label={`Theme: ${theme}. Switch to ${next}`} title={`Theme: ${theme}`}>
          <ThemeIcon className="!size-[18px]" />
        </Button>
        <NotificationBell />
        <AccountMenu align="end">
          <button className="ml-1 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden" aria-label="Account menu">
            <Avatar className="h-7 w-7">
              {profile?.avatar_url && <AvatarImage src={profile.avatar_url} alt="" />}
              <AvatarFallback className="bg-primary text-xs text-primary-foreground">{initials(name)}</AvatarFallback>
            </Avatar>
          </button>
        </AccountMenu>
      </div>
    </header>
  );
}
