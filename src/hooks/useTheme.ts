import { useEffect } from 'react';
import { applyTheme, useUIStore } from '@/store/uiStore';
import { useProfile } from './useProfile';
import type { Language } from '@/lib/i18n';

/** Keeps the UI store in sync with profile preferences and applies the theme class. */
export function useThemeSync() {
  const theme = useUIStore((s) => s.theme);
  const setTheme = useUIStore((s) => s.setTheme);
  const setLanguage = useUIStore((s) => s.setLanguage);
  const { data: profile } = useProfile();

  useEffect(() => {
    if (profile) {
      setTheme(profile.theme);
      setLanguage((profile.language === 'uz' ? 'uz' : 'en') as Language);
    }
  }, [profile, setTheme, setLanguage]);

  useEffect(() => {
    applyTheme(theme);
    if (theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = () => applyTheme('system');
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, [theme]);
}
