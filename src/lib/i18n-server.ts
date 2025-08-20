import { createInstance } from 'i18next';
import resourcesToBackend from 'i18next-resources-to-backend';
import { initReactI18next } from 'react-i18next/initReactI18next';

const languages = ['de', 'en'];
const defaultLanguage = 'de';

const initI18next = async (lng: string, ns: string | string[]) => {
  const i18nInstance = createInstance();
  await i18nInstance
    .use(initReactI18next)
    .use(
      resourcesToBackend((language: string, namespace: string) => {
        return import(`../locales/${language}/${namespace}.json`);
      })
    )
    .init({
      debug: false,
      supportedLngs: languages,
      fallbackLng: defaultLanguage,
      lng,
      fallbackNS: 'common',
      defaultNS: 'common',
      ns,
    });
  return i18nInstance;
};

export async function getServerTranslation(
  lng?: string,
  ns: string | string[] = 'common'
) {
  const language = lng || defaultLanguage;
  const i18nextInstance = await initI18next(language, ns);

  return {
    t: i18nextInstance.getFixedT(language, Array.isArray(ns) ? ns[0] : ns),
    i18n: i18nextInstance,
  };
}

export { languages, defaultLanguage };
