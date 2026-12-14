import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppTheme, DefaultView } from '@/types';
import type { Language } from '@/lib/i18n';

interface UIState {
  theme: AppTheme;
  language: Language;
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  searchOpen: boolean;
  applicationsView: DefaultView | null;
  setTheme: (theme: AppTheme) => void;
  setLanguage: (language: Language) => void;
  toggleSidebar: () => void;
  setMobileNavOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setApplicationsView: (view: DefaultView) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      theme: 'system',
      language: 'en',
      sidebarCollapsed: false,
      mobileNavOpen: false,
      searchOpen: false,
      applicationsView: null,
      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => set({ language }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
      setSearchOpen: (searchOpen) => set({ searchOpen }),
      setApplicationsView: (applicationsView) => set({ applicationsView }),
    }),
    {
      name: 'jobtrack-ui',
      partialize: (s) => ({ theme: s.theme, language: s.language, sidebarCollapsed: s.sidebarCollapsed }),
    },
  ),
);

/** Applies the theme class to <html>, following the OS setting for "system". */
export function applyTheme(theme: AppTheme) {
  const root = document.documentElement;
  const dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  root.classList.toggle('dark', dark);
  root.style.colorScheme = dark ? 'dark' : 'light';
}
