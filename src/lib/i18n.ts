import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
// import LanguageDetector from 'i18next-browser-languagedetector';
import resourcesToBackend from 'i18next-resources-to-backend';
import { languages, defaultLanguage } from './i18n-constants';

i18n
  .use(
    resourcesToBackend((language: string, namespace: string) => {
      return import(`../locales/${language}/${namespace}.json`);
    })
  )
  // Temporarily disable language detector to prevent hydration mismatches
  // .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    debug: false,
    lng: defaultLanguage, // Force default language
    fallbackLng: defaultLanguage,
    supportedLngs: languages,
    interpolation: {
      escapeValue: false, // React already does escaping
    },
    react: {
      useSuspense: false,
    },
    // Temporarily disable detection to match server behavior
    // detection: {
    //   order: ['localStorage', 'cookie', 'navigator', 'htmlTag'],
    //   lookupLocalStorage: 'i18nextLng',
    //   lookupCookie: 'i18next',
    //   caches: ['localStorage', 'cookie'],
    // },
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
