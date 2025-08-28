import { notFound } from 'next/navigation';
import { getRequestConfig } from 'next-intl/server';
import { languages } from '@/lib/i18n-constants';

export type Locale = (typeof languages)[number];

export default getRequestConfig(async ({ locale }) => {
  // Validate that the incoming `locale` parameter is valid
  if (!locale || !languages.includes(locale as Locale)) notFound();

  // Load all translation namespaces for the locale
  const [auth, common, dashboard, errors, forms, navigation, pages] =
    await Promise.all([
      import(`../locales/${locale}/auth.json`).then((module) => module.default),
      import(`../locales/${locale}/common.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/dashboard.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/errors.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/forms.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/navigation.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/pages.json`).then(
        (module) => module.default
      ),
    ]);

  return {
    locale: locale as string,
    messages: {
      auth,
      common,
      dashboard,
      errors,
      forms,
      navigation,
      pages,
    },
  };
});
