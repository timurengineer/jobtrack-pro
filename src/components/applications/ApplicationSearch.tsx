import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useFiltersStore } from '@/store/filtersStore';
import { useDebounce } from '@/hooks/useDebounce';
import { useT } from '@/lib/i18n';

export function ApplicationSearch() {
  const search = useFiltersStore((s) => s.filters.search);
  const setFilter = useFiltersStore((s) => s.setFilter);
  const [value, setValue] = useState(search);
  const debounced = useDebounce(value, 200);
  const t = useT();

  useEffect(() => {
    if (debounced !== search) setFilter('search', debounced);
  }, [debounced, search, setFilter]);

  useEffect(() => setValue(search), [search]);

  return (
    <div className="relative w-full sm:w-56 sm:shrink-0">
      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <Input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={t('search.placeholder')}
        aria-label="Search applications"
        className="h-8 border-transparent bg-muted pl-8 pr-8 focus-visible:bg-background"
      />
      {value && (
        <button
          type="button"
          onClick={() => setValue('')}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
