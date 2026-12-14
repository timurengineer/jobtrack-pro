import { BarChart3, Briefcase, LayoutDashboard, Settings, type LucideIcon } from 'lucide-react';
import { ROUTES } from '@/lib/constants';
import type { TranslationKey } from '@/lib/i18n';

export const NAV_ITEMS: { to: string; labelKey: TranslationKey; icon: LucideIcon }[] = [
  { to: ROUTES.dashboard, labelKey: 'nav.dashboard', icon: LayoutDashboard },
  { to: ROUTES.applications, labelKey: 'nav.applications', icon: Briefcase },
  { to: ROUTES.analytics, labelKey: 'nav.analytics', icon: BarChart3 },
  { to: ROUTES.settings, labelKey: 'nav.settings', icon: Settings },
];
