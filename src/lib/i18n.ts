import { useUIStore } from '@/store/uiStore';

export type Language = 'en' | 'uz';

const en = {
  'nav.dashboard': 'Dashboard',
  'nav.applications': 'Applications',
  'nav.analytics': 'Analytics',
  'nav.settings': 'Settings',
  'nav.logout': 'Log out',
  'nav.profile': 'Profile',
  'nav.search': 'Search',
  'nav.new': 'New application',
  'nav.workspace': 'Workspace',
  'nav.pipeline': 'Pipeline',
  'nav.theme': 'Theme',
  'action.add_application': 'Add application',
  'action.save': 'Save',
  'action.cancel': 'Cancel',
  'action.delete': 'Delete',
  'action.edit': 'Edit',
  'action.view': 'View',
  'action.export': 'Export',
  'action.retry': 'Try again',
  'action.back': 'Back',
  'dashboard.title': 'Dashboard',
  'dashboard.subtitle': "Here's how your job search is going.",
  'dashboard.welcome': 'Welcome back',
  'metric.total': 'Total Applications',
  'metric.active': 'Active Applications',
  'metric.interviews': 'Interviews Scheduled',
  'metric.offers': 'Offers Received',
  'metric.success': 'Success Rate',
  'applications.title': 'Applications',
  'applications.subtitle': 'Track every opportunity from wishlist to offer.',
  'analytics.title': 'Analytics',
  'analytics.subtitle': 'Understand what is working in your search.',
  'settings.title': 'Settings',
  'settings.subtitle': 'Manage your profile, preferences and account.',
  'notifications.title': 'Notifications',
  'notifications.empty': "You're all caught up",
  'search.placeholder': 'Search company, position, skills…',
  'view.kanban': 'Kanban',
  'view.table': 'Table',
  'view.calendar': 'Calendar',
} as const;

export type TranslationKey = keyof typeof en;

const uz: Record<TranslationKey, string> = {
  'nav.dashboard': 'Boshqaruv paneli',
  'nav.applications': 'Arizalar',
  'nav.analytics': 'Tahlil',
  'nav.settings': 'Sozlamalar',
  'nav.logout': 'Chiqish',
  'nav.profile': 'Profil',
  'nav.search': 'Qidirish',
  'nav.new': 'Yangi ariza',
  'nav.workspace': 'Ish maydoni',
  'nav.pipeline': 'Bosqichlar',
  'nav.theme': 'Mavzu',
  'action.add_application': "Ariza qo'shish",
  'action.save': 'Saqlash',
  'action.cancel': 'Bekor qilish',
  'action.delete': "O'chirish",
  'action.edit': 'Tahrirlash',
  'action.view': "Ko'rish",
  'action.export': 'Eksport',
  'action.retry': 'Qayta urinish',
  'action.back': 'Orqaga',
  'dashboard.title': 'Boshqaruv paneli',
  'dashboard.subtitle': 'Ish qidirishingiz qanday ketayotganini kuzating.',
  'dashboard.welcome': 'Xush kelibsiz',
  'metric.total': 'Jami arizalar',
  'metric.active': 'Faol arizalar',
  'metric.interviews': 'Rejalashtirilgan intervyular',
  'metric.offers': 'Olingan takliflar',
  'metric.success': 'Muvaffaqiyat darajasi',
  'applications.title': 'Arizalar',
  'applications.subtitle': "Har bir imkoniyatni istaklar ro'yxatidan taklifgacha kuzating.",
  'analytics.title': 'Tahlil',
  'analytics.subtitle': 'Qidiruvingizda nima ishlayotganini tushuning.',
  'settings.title': 'Sozlamalar',
  'settings.subtitle': 'Profil, afzalliklar va hisobni boshqaring.',
  'notifications.title': 'Bildirishnomalar',
  'notifications.empty': "Yangi bildirishnomalar yo'q",
  'search.placeholder': "Kompaniya, lavozim, ko'nikmalar bo'yicha qidirish…",
  'view.kanban': 'Kanban',
  'view.table': 'Jadval',
  'view.calendar': 'Kalendar',
};

const dictionaries: Record<Language, Record<TranslationKey, string>> = { en, uz };

export function translate(lang: Language, key: TranslationKey): string {
  return dictionaries[lang]?.[key] ?? en[key];
}

export function useT() {
  const language = useUIStore((s) => s.language);
  return (key: TranslationKey) => translate(language, key);
}
