import { create } from 'zustand';
import type { ApplicationFiltersState, SortState } from '@/types';
import { DEFAULT_FILTERS, DEFAULT_SORT } from '@/lib/filters';

interface FiltersState {
  filters: ApplicationFiltersState;
  sort: SortState;
  page: number;
  selectedIds: string[];
  setFilter: <K extends keyof ApplicationFiltersState>(key: K, value: ApplicationFiltersState[K]) => void;
  toggleArrayFilter: <K extends 'statuses' | 'priorities' | 'jobTypes' | 'locationTypes'>(
    key: K,
    value: ApplicationFiltersState[K][number],
  ) => void;
  resetFilters: () => void;
  setSort: (sort: SortState) => void;
  toggleSort: (field: SortState['field']) => void;
  setPage: (page: number) => void;
  toggleSelected: (id: string) => void;
  setSelected: (ids: string[]) => void;
  clearSelected: () => void;
}

export const useFiltersStore = create<FiltersState>((set) => ({
  filters: DEFAULT_FILTERS,
  sort: DEFAULT_SORT,
  page: 1,
  selectedIds: [],
  setFilter: (key, value) => set((s) => ({ filters: { ...s.filters, [key]: value }, page: 1 })),
  toggleArrayFilter: (key, value) =>
    set((s) => {
      const current = s.filters[key] as string[];
      const next = current.includes(value as string) ? current.filter((v) => v !== value) : [...current, value as string];
      return { filters: { ...s.filters, [key]: next }, page: 1 };
    }),
  resetFilters: () => set({ filters: DEFAULT_FILTERS, page: 1 }),
  setSort: (sort) => set({ sort }),
  toggleSort: (field) =>
    set((s) => ({
      sort: { field, direction: s.sort.field === field && s.sort.direction === 'desc' ? 'asc' : 'desc' },
    })),
  setPage: (page) => set({ page }),
  toggleSelected: (id) =>
    set((s) => ({
      selectedIds: s.selectedIds.includes(id) ? s.selectedIds.filter((x) => x !== id) : [...s.selectedIds, id],
    })),
  setSelected: (selectedIds) => set({ selectedIds }),
  clearSelected: () => set({ selectedIds: [] }),
}));
