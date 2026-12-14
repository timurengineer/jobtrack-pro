import { NavLink } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useUIStore } from '@/store/uiStore';
import { useT } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { NAV_ITEMS } from './navItems';

/** Hamburger drawer + bottom tab bar for small screens. */
export function MobileNav({ onAddApplication }: { onAddApplication: () => void }) {
  const open = useUIStore((s) => s.mobileNavOpen);
  const setOpen = useUIStore((s) => s.setMobileNavOpen);
  const t = useT();

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="border-b p-4">
            <SheetTitle asChild>
              <div>
                <Logo />
              </div>
            </SheetTitle>
            <SheetDescription className="sr-only">Navigation menu</SheetDescription>
          </SheetHeader>
          <nav className="space-y-1 p-3">
            {NAV_ITEMS.map(({ to, labelKey, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium',
                    isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                  )
                }
              >
                <Icon className="h-5 w-5" aria-hidden />
                {t(labelKey)}
              </NavLink>
            ))}
          </nav>
        </SheetContent>
      </Sheet>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
        aria-label="Bottom navigation"
      >
        {NAV_ITEMS.slice(0, 2).map(({ to, labelKey, icon: Icon }) => (
          <BottomLink key={to} to={to} label={t(labelKey)} Icon={Icon} />
        ))}
        <div className="flex items-center justify-center">
          <Button size="icon" className="h-11 w-11 -translate-y-3 rounded-full shadow-lg" onClick={onAddApplication} aria-label={t('action.add_application')}>
            <Plus className="!size-5" />
          </Button>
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
        cn('flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium', isActive ? 'text-primary' : 'text-muted-foreground')
      }
    >
      <Icon className="h-5 w-5" aria-hidden />
      <span className="max-w-full truncate px-1">{label}</span>
    </NavLink>
  );
}
