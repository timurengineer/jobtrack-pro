import { NavLink } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { useUIStore } from '@/store/uiStore';
import { useT } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { NAV_ITEMS } from './navItems';
import { SidebarContent } from './Sidebar';

/** Drawer (same content as the desktop sidebar) + bottom tab bar for small screens. */
export function MobileNav({ onAddApplication }: { onAddApplication: () => void }) {
  const open = useUIStore((s) => s.mobileNavOpen);
  const setOpen = useUIStore((s) => s.setMobileNavOpen);
  const t = useT();

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 gap-0 bg-sidebar p-0 pt-1">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">Navigation menu</SheetDescription>
          <SidebarContent onAddApplication={onAddApplication} onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
        aria-label="Bottom navigation"
      >
        {NAV_ITEMS.slice(0, 2).map(({ to, labelKey, icon: Icon }) => (
          <BottomLink key={to} to={to} label={t(labelKey)} Icon={Icon} />
        ))}
        <div className="flex items-center justify-center">
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground active:scale-95"
            onClick={onAddApplication}
            aria-label={t('action.add_application')}
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
        {NAV_ITEMS.slice(2).map(({ to, labelKey, icon: Icon }) => (
          <BottomLink key={to} to={to} label={t(labelKey)} Icon={Icon} />
        ))}
      </nav>
    </>
  );
}

function BottomLink({ to, label, Icon }: { to: string; label: string; Icon: React.ComponentType<{ className?: string }> }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn('flex flex-col items-center justify-center gap-0.5 py-2 text-[11px]', isActive ? 'font-medium text-foreground' : 'text-muted-foreground')
      }
    >
      <Icon className="h-5 w-5" aria-hidden />
      <span className="max-w-full truncate px-1">{label}</span>
    </NavLink>
  );
}
