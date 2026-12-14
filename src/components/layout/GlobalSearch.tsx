import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover';
import { CompanyLogo } from '@/components/common/CompanyLogo';
import { StatusBadge } from '@/components/common/Badges';
import { useApplications } from '@/hooks/useApplications';
import { useDebounce } from '@/hooks/useDebounce';
import { matchesSearch } from '@/lib/filters';
import { useT } from '@/lib/i18n';
import { ROUTES } from '@/lib/constants';
import { cn } from '@/lib/utils';

/** Navbar search across company, position, location, skills and notes. Ctrl/⌘+K to focus. */
export function GlobalSearch() {
  const [term, setTerm] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const debounced = useDebounce(term, 150);
  const { data: apps } = useApplications();
  const t = useT();

  const results = useMemo(
    () => (debounced.trim() ? (apps ?? []).filter((a) => matchesSearch(a, debounced)).slice(0, 8) : []),
    [apps, debounced],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => setActive(0), [debounced]);

  const go = (id: string) => {
    navigate(ROUTES.application(id));
    setTerm('');
    setOpen(false);
    inputRef.current?.blur();
  };

  return (
    <Popover open={open && term.trim().length > 0} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded={open && results.length > 0}
            aria-controls="global-search-results"
            aria-label="Search applications"
            value={term}
            onChange={(e) => {
              setTerm(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActive((i) => Math.min(i + 1, results.length - 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActive((i) => Math.max(i - 1, 0));
              } else if (e.key === 'Enter' && results[active]) {
                go(results[active].id);
              } else if (e.key === 'Escape') {
                setOpen(false);
              }
            }}
            placeholder={t('search.placeholder')}
            className="h-10 w-full rounded-lg border border-input bg-muted/50 pl-9 pr-14 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:bg-background focus:ring-2 focus:ring-ring"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border bg-background px-1.5 text-[10px] font-medium text-muted-foreground sm:block">
            Ctrl K
          </kbd>
        </div>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        className="w-[var(--radix-popover-trigger-width)] min-w-[280px] p-1"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <ul id="global-search-results" role="listbox" aria-label="Search results">
          {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted-foreground">No matching applications</li>}
          {results.map((a, i) => (
            <li key={a.id} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => go(a.id)}
                className={cn('flex w-full items-center gap-3 rounded-md px-2 py-2 text-left', i === active && 'bg-accent')}
              >
                <CompanyLogo name={a.company_name} logoUrl={a.company_logo_url} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{a.company_name}</span>
                  <span className="block truncate text-xs text-muted-foreground">{a.position}</span>
                </span>
                <StatusBadge status={a.status} className="hidden sm:inline-flex" />
              </button>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
