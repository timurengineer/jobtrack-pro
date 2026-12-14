import { NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronsLeft,
  ChevronsRight,
  ChevronsUpDown,
  LogOut,
  Monitor,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  User,
  type LucideIcon,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useAuth } from '@/hooks/useAuth';
import { useProfile, useUpdatePreferences } from '@/hooks/useProfile';
import { useApplications } from '@/hooks/useApplications';
import { useUIStore } from '@/store/uiStore';
import { useFiltersStore } from '@/store/filtersStore';
import { useT } from '@/lib/i18n';
import { APPLICATION_STATUSES, ROUTES, STATUS_META } from '@/lib/constants';
import { cn, initials } from '@/lib/utils';
import type { AppTheme } from '@/types';
import { NAV_ITEMS } from './navItems';

const THEME_ICON: Record<AppTheme, LucideIcon> = { light: Sun, dark: Moon, system: Monitor };
const NEXT_THEME: Record<AppTheme, AppTheme> = { light: 'dark', dark: 'system', system: 'light' };

/** Cycles light → dark → system and stores the choice on the profile. */
export function useThemeCycle() {
  const theme = useUIStore((s) => s.theme);
  const setTheme = useUIStore((s) => s.setTheme);
  const { data: profile } = useProfile();
  const updatePrefs = useUpdatePreferences();
  return {
    theme,
    Icon: THEME_ICON[theme],
    next: NEXT_THEME[theme],
    cycle: () => {
      const next = NEXT_THEME[theme];
      setTheme(next);
      if (profile) updatePrefs.mutate({ theme: next });
    },
  };
}

/** Account menu: profile, settings, theme and sign-out. */
export function AccountMenu({ children, align = 'start' }: { children: React.ReactNode; align?: 'start' | 'end' }) {
  const { user, signOut } = useAuth();
  const { data: profile } = useProfile();
  const { theme, Icon: ThemeIcon, cycle } = useThemeCycle();
  const t = useT();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="w-60">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate text-sm font-medium text-foreground">{profile?.full_name || 'Your account'}</p>
          <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <NavLink to={`${ROUTES.settings}?tab=profile`}>
            <User /> {t('nav.profile')}
          </NavLink>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <NavLink to={ROUTES.settings}>
            <Settings /> {t('nav.settings')}
          </NavLink>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={(e) => { e.preventDefault(); cycle(); }}>
          <ThemeIcon /> {t('nav.theme')}
          <span className="ml-auto text-xs capitalize text-muted-foreground">{theme}</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={signOut} destructive>
          <LogOut /> {t('nav.logout')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function WorkspaceAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <span className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary text-[11px] font-semibold text-primary-foreground', className)}>
      {initials(name).slice(0, 1)}
    </span>
  );
}

interface RowProps {
  icon: LucideIcon | React.ComponentType<{ className?: string }>;
  label: string;
  collapsed?: boolean;
  hint?: React.ReactNode;
}

function rowClass(collapsed?: boolean, active?: boolean) {
  return cn(
    'group/row flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground',
    collapsed && 'justify-center px-0',
    active && 'bg-sidebar-accent font-medium text-foreground',
  );
}

function RowInner({ icon: Icon, label, collapsed, hint }: RowProps) {
  return (
    <>
      <Icon className="h-[18px] w-[18px] shrink-0 opacity-80" aria-hidden />
      {collapsed ? <span className="sr-only">{label}</span> : <span className="truncate">{label}</span>}
      {!collapsed && hint && <span className="ml-auto text-xs text-muted-foreground">{hint}</span>}
    </>
  );
}

function WithTooltip({ collapsed, label, children }: { collapsed?: boolean; label: string; children: React.ReactElement }) {
  if (!collapsed) return children;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

interface SidebarContentProps {
  collapsed?: boolean;
  onAddApplication: () => void;
  /** Called after any navigation (closes the mobile drawer). */
  onNavigate?: () => void;
  onToggleCollapse?: () => void;
}

/** Sidebar body shared by the desktop rail and the mobile drawer. */
export function SidebarContent({ collapsed, onAddApplication, onNavigate, onToggleCollapse }: SidebarContentProps) {
  const t = useT();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const { data: apps } = useApplications();
  const setSearchOpen = useUIStore((s) => s.setSearchOpen);
  const resetFilters = useFiltersStore((s) => s.resetFilters);
  const setFilter = useFiltersStore((s) => s.setFilter);

  const name = profile?.full_name || user?.email || 'User';
  const firstName = profile?.full_name?.split(' ')[0];
  const counts = (apps ?? []).reduce<Record<string, number>>((acc, a) => {
    if (!a.is_archived) acc[a.status] = (acc[a.status] ?? 0) + 1;
    return acc;
  }, {});

  const openStatus = (status: (typeof APPLICATION_STATUSES)[number]) => {
    resetFilters();
    setFilter('statuses', [status]);
    navigate(ROUTES.applications);
    onNavigate?.();
  };

  return (
    <div className="flex h-full flex-col">
      <div className={cn('flex items-center gap-1 p-2', collapsed && 'flex-col')}>
        <AccountMenu>
          <button
            type="button"
            className={cn('flex h-9 min-w-0 flex-1 items-center gap-2 rounded-md px-2 text-left hover:bg-sidebar-accent', collapsed && 'flex-none justify-center px-0 w-9')}
            aria-label="Account menu"
          >
            <WorkspaceAvatar name={name} />
            {!collapsed && (
              <>
                <span className="truncate text-sm font-medium text-foreground">{firstName ? `${firstName}'s JobTrack` : 'JobTrack Pro'}</span>
                <ChevronsUpDown className="ml-auto h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden />
              </>
            )}
          </button>
        </AccountMenu>
        {onToggleCollapse && (
          <WithTooltip collapsed={collapsed} label="Expand sidebar">
            <button
              type="button"
              onClick={onToggleCollapse}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
            </button>
          </WithTooltip>
        )}
      </div>

      <div className="space-y-px px-2">
        <WithTooltip collapsed={collapsed} label={t('nav.search')}>
          <button type="button" className={rowClass(collapsed)} onClick={() => { onNavigate?.(); setSearchOpen(true); }}>
            <RowInner icon={Search} label={t('nav.search')} collapsed={collapsed} hint={<kbd className="font-sans">Ctrl K</kbd>} />
          </button>
        </WithTooltip>
        <WithTooltip collapsed={collapsed} label={t('nav.new')}>
          <button type="button" className={rowClass(collapsed)} onClick={() => { onNavigate?.(); onAddApplication(); }}>
            <RowInner icon={Plus} label={t('nav.new')} collapsed={collapsed} />
          </button>
        </WithTooltip>
      </div>

      <nav className="mt-5 flex-1 overflow-y-auto px-2 scrollbar-thin" aria-label="Main navigation">
        {!collapsed && <p className="mb-1 px-2 text-xs font-medium text-muted-foreground">{t('nav.workspace')}</p>}
        <div className="space-y-px">
          {NAV_ITEMS.map(({ to, labelKey, icon }) => (
            <WithTooltip key={to} collapsed={collapsed} label={t(labelKey)}>
              <NavLink to={to} onClick={onNavigate} className={({ isActive }) => rowClass(collapsed, isActive)}>
                <RowInner icon={icon} label={t(labelKey)} collapsed={collapsed} />
              </NavLink>
            </WithTooltip>
          ))}
        </div>

        {!collapsed && (
          <>
            <p className="mb-1 mt-6 px-2 text-xs font-medium text-muted-foreground">{t('nav.pipeline')}</p>
            <div className="space-y-px">
              {APPLICATION_STATUSES.map((status) => (
                <button key={status} type="button" className={rowClass(false)} onClick={() => openStatus(status)}>
                  <span className="flex h-[18px] w-[18px] items-center justify-center" aria-hidden>
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: STATUS_META[status].color }} />
                  </span>
                  <span className="truncate">{STATUS_META[status].label}</span>
                  <span className="ml-auto text-xs tabular-nums text-muted-foreground">{counts[status] ?? 0}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </nav>
    </div>
  );
}

export function Sidebar({ onAddApplication }: { onAddApplication: () => void }) {
  const collapsed = useUIStore((s) => s.sidebarCollapsed);
  const toggle = useUIStore((s) => s.toggleSidebar);
  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-dvh shrink-0 border-r bg-sidebar transition-[width] duration-200 lg:block',
        collapsed ? 'w-[52px]' : 'w-60',
      )}
    >
      <SidebarContent collapsed={collapsed} onAddApplication={onAddApplication} onToggleCollapse={toggle} />
    </aside>
  );
}
