import i18n from 'i18next';
import HttpBackend from 'i18next-http-backend';
import { initReactI18next } from 'react-i18next';
import { storageService } from '@/services/storage';

export const SUPPORTED_LANGUAGES = ['en', 'es', 'it'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const normalizeLanguage = (raw: string | null | undefined): SupportedLanguage | null => {
  if (!raw || typeof raw !== 'string') return null;
  const primary = raw.trim().toLowerCase().split(/[-_]/)[0];
  if ((SUPPORTED_LANGUAGES as readonly string[]).includes(primary)) {
    return primary as SupportedLanguage;
  }
  return null;
};

export const detectBrowserLanguage = (): SupportedLanguage => {
  if (typeof navigator === 'undefined') return 'en';

  const candidates: string[] = [];
  if (Array.isArray(navigator.languages)) {
    candidates.push(...navigator.languages);
  }
  if (navigator.language) {
    candidates.push(navigator.language);
  }

  for (const candidate of candidates) {
    const matched = normalizeLanguage(candidate);
    if (matched) return matched;
  }

  return 'en';
};

export const getInitialLanguage = (): SupportedLanguage => {
  const saved = normalizeLanguage(storageService.getSavedLanguage());
  if (saved) return saved;
  return detectBrowserLanguage();
};

const syncDocumentLang = (lng: string) => {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = normalizeLanguage(lng) ?? 'en';
  }
};

const initialLanguage = getInitialLanguage();
syncDocumentLang(initialLanguage);

i18n
  .use(HttpBackend)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    supportedLngs: [...SUPPORTED_LANGUAGES],
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    lng: initialLanguage,
    ns: ['common', 'navigation'],
    defaultNS: 'common',
    debug: false,
    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
    },
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: true,
    },
  });

i18n.on('languageChanged', syncDocumentLang);

export default i18n;
