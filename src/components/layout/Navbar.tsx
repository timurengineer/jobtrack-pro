import { Link } from 'react-router-dom';
import { LogOut, Menu, Monitor, Moon, Settings, Sun, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { NotificationBell } from '@/components/notifications/NotificationBell';
import { GlobalSearch } from './GlobalSearch';
import { useAuth } from '@/hooks/useAuth';
import { useProfile, useUpdatePreferences } from '@/hooks/useProfile';
import { useUIStore } from '@/store/uiStore';
import { useT } from '@/lib/i18n';
import { ROUTES } from '@/lib/constants';
import { initials } from '@/lib/utils';
import type { AppTheme } from '@/types';

export function Navbar() {
  const { user, signOut } = useAuth();
  const { data: profile } = useProfile();
  const setMobileNavOpen = useUIStore((s) => s.setMobileNavOpen);
  const theme = useUIStore((s) => s.theme);
  const setTheme = useUIStore((s) => s.setTheme);
  const updatePrefs = useUpdatePreferences();
  const t = useT();

  const name = profile?.full_name || user?.email || 'User';
  const nextTheme: Record<AppTheme, AppTheme> = { light: 'dark', dark: 'system', system: 'light' };
  const ThemeIcon = theme === 'light' ? Sun : theme === 'dark' ? Moon : Monitor;

  const cycleTheme = () => {
    const next = nextTheme[theme];
    setTheme(next);
    if (profile) updatePrefs.mutate({ theme: next });
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur sm:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileNavOpen(true)} aria-label="Open menu">
        <Menu className="!size-5" />
      </Button>

      <GlobalSearch />

      <div className="ml-auto flex items-center gap-1">
        <Button variant="ghost" size="icon" onClick={cycleTheme} aria-label={`Theme: ${theme}. Switch to ${nextTheme[theme]}`} title={`Theme: ${theme}`}>
          <ThemeIcon className="!size-5" />
        </Button>
        <NotificationBell />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="ml-1 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Account menu">
              <Avatar className="h-9 w-9">
                {profile?.avatar_url && <AvatarImage src={profile.avatar_url} alt="" />}
                <AvatarFallback className="bg-primary/15 text-primary">{initials(name)}</AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <p className="truncate text-sm font-semibold text-foreground">{profile?.full_name || 'Your account'}</p>
              <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to={`${ROUTES.settings}?tab=profile`}>
                <User /> {t('nav.profile')}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to={ROUTES.settings}>
                <Settings /> {t('nav.settings')}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={signOut} destructive>
              <LogOut /> {t('nav.logout')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
