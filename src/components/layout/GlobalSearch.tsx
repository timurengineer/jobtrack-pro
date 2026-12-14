import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CornerDownLeft, Search } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { CompanyLogo } from '@/components/common/CompanyLogo';
import { StatusBadge } from '@/components/common/Badges';
import { useApplications } from '@/hooks/useApplications';
import { useDebounce } from '@/hooks/useDebounce';
import { matchesSearch } from '@/lib/filters';
import { useT } from '@/lib/i18n';
import { ROUTES } from '@/lib/constants';
import { useUIStore } from '@/store/uiStore';
import { cn } from '@/lib/utils';

/** Opens the search dialog; Ctrl/⌘+K works anywhere in the app. */
export function useSearchShortcut() {
  const setOpen = useUIStore((s) => s.setSearchOpen);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!useUIStore.getState().searchOpen);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpen]);
}

/** Notion-style search palette across company, position, location, skills and notes. */
export function GlobalSearch() {
  const open = useUIStore((s) => s.searchOpen);
  const setOpen = useUIStore((s) => s.setSearchOpen);
  const [term, setTerm] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const debounced = useDebounce(term, 120);
  const { data: apps } = useApplications();
  const t = useT();

  const results = useMemo(() => {
    const list = apps ?? [];
    return (debounced.trim() ? list.filter((a) => matchesSearch(a, debounced)) : list).slice(0, 8);
  }, [apps, debounced]);

  useEffect(() => setActive(0), [debounced]);
  useEffect(() => {
    if (!open) setTerm('');
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    navigate(ROUTES.application(id));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent hideClose className="top-[12vh] max-w-xl translate-y-0 gap-0 overflow-hidden p-0 sm:p-0">
        <DialogTitle className="sr-only">{t('nav.search')}</DialogTitle>
        <DialogDescription className="sr-only">Search applications</DialogDescription>
        <div className="flex items-center gap-2.5 border-b px-4">
          <Search className="h-[18px] w-[18px] shrink-0 text-muted-foreground" aria-hidden />
          <input
            ref={inputRef}
            autoFocus
            type="search"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="global-search-results"
            aria-label="Search applications"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActive((i) => Math.min(i + 1, results.length - 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActive((i) => Math.max(i - 1, 0));
              } else if (e.key === 'Enter' && results[active]) {
                go(results[active].id);
              }
            }}
            placeholder={t('search.placeholder')}
            className="h-12 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground/70 [&::-webkit-search-cancel-button]:hidden"
          />
          <kbd className="hidden rounded border bg-muted px-1.5 text-[10px] font-medium text-muted-foreground sm:block">Esc</kbd>
        </div>
        <div className="max-h-[min(60vh,420px)] overflow-y-auto p-1.5">
          <p className="px-2 pb-1 pt-2 text-xs font-medium text-muted-foreground">
            {debounced.trim() ? 'Results' : 'Recent applications'}
          </p>
          <ul id="global-search-results" role="listbox" aria-label="Search results">
            {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-muted-foreground">No matching applications</li>}
            {results.map((a, i) => (
              <li key={a.id} role="option" aria-selected={i === active}>
                <button
                  type="button"
                  onMouseMove={() => setActive(i)}
                  onClick={() => go(a.id)}
                  className={cn('flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left', i === active && 'bg-accent')}
                >
                  <CompanyLogo name={a.company_name} logoUrl={a.company_logo_url} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{a.company_name}</span>
                    <span className="block truncate text-xs text-muted-foreground">{a.position}</span>
                  </span>
                  <StatusBadge status={a.status} className="hidden sm:inline-flex" />
                  <CornerDownLeft className={cn('h-3.5 w-3.5 text-muted-foreground', i === active ? 'opacity-100' : 'opacity-0')} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex items-center gap-3 border-t bg-muted/60 px-4 py-2 text-[11px] text-muted-foreground">
          <span><kbd className="font-sans">↑↓</kbd> to navigate</span>
          <span><kbd className="font-sans">↵</kbd> to open</span>
          <span className="ml-auto">Ctrl K</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
