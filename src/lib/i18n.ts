import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import resourcesToBackend from 'i18next-resources-to-backend';
import { languages, defaultLanguage } from './i18n-constants';

i18n
  .use(
    resourcesToBackend((language: string, namespace: string) => {
      return import(`../locales/${language}/${namespace}.json`);
    })
  )
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    debug: false,
    // Don't set lng, let the detector handle it
    fallbackLng: defaultLanguage,
    supportedLngs: languages,
    interpolation: {
      escapeValue: false, // React already does escaping
    },
    react: {
      useSuspense: false,
    },
    // Enable language detection
    detection: {
      order: ['localStorage', 'cookie', 'navigator', 'htmlTag'],
      lookupLocalStorage: 'i18nextLng',
      lookupCookie: 'i18next',
      caches: ['localStorage', 'cookie'],
    },
    // Load translation files dynamically
    ns: ['common', 'navigation', 'auth', 'dashboard', 'forms', 'errors'],
    defaultNS: 'common',
    // Important: Ensure consistent rendering
    initImmediate: false,
    // Preload resources to prevent hydration mismatches
    preload: languages,
  });

export default i18n;
export { languages, defaultLanguage } from './i18n-constants';
