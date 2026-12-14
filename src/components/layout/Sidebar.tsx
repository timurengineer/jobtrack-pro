import { NavLink } from 'react-router-dom';
import { ChevronsLeft, ChevronsRight, Plus } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useUIStore } from '@/store/uiStore';
import { useT } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { NAV_ITEMS } from './navItems';

interface SidebarProps {
  onAddApplication: () => void;
}

export function Sidebar({ onAddApplication }: SidebarProps) {
  const collapsed = useUIStore((s) => s.sidebarCollapsed);
  const toggle = useUIStore((s) => s.toggleSidebar);
  const t = useT();

  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-dvh shrink-0 flex-col border-r bg-card transition-[width] duration-200 lg:flex',
        collapsed ? 'w-[72px]' : 'w-64',
      )}
      aria-label="Main navigation"
    >
      <div className={cn('flex h-16 items-center border-b px-4', collapsed && 'justify-center px-0')}>
        <Logo collapsed={collapsed} />
      </div>

      <div className={cn('p-3', collapsed && 'px-2')}>
        <Button onClick={onAddApplication} className={cn('w-full', collapsed && 'px-0')} aria-label={t('action.add_application')}>
          <Plus /> {!collapsed && t('action.add_application')}
        </Button>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {NAV_ITEMS.map(({ to, labelKey, icon: Icon }) => {
          const link = (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  collapsed && 'justify-center px-0',
                  isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                )
              }
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden />
              {collapsed ? <span className="sr-only">{t(labelKey)}</span> : t(labelKey)}
            </NavLink>
          );
          return collapsed ? (
            <Tooltip key={to}>
              <TooltipTrigger asChild>{link}</TooltipTrigger>
              <TooltipContent side="right">{t(labelKey)}</TooltipContent>
            </Tooltip>
          ) : (
            link
          );
        })}
      </nav>

      <div className="border-t p-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggle}
          className={cn('w-full justify-start text-muted-foreground', collapsed && 'justify-center')}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronsRight /> : <><ChevronsLeft /> Collapse</>}
        </Button>
      </div>
    </aside>
  );
}
