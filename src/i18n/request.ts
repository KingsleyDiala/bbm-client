import { getRequestConfig } from 'next-intl/server';
import { headers } from 'next/headers';
import { languages, defaultLanguage } from '@/lib/i18n-constants';

export type Locale = (typeof languages)[number];

export default getRequestConfig(async () => {
  // Get locale from middleware header or fallback to default
  const headersList = headers();
  const locale = headersList.get('x-locale') || defaultLanguage;

  // Validate that the locale is valid
  const validLocale = languages.includes(locale as Locale)
    ? locale
    : defaultLanguage;

  // Load all translation namespaces for the locale
  const [
    auth,
    booking,
    common,
    companySettings,
    compliance,
    creditTransactions,
    dashboard,
    errors,
    forms,
    licenseApplications,
    navigation,
    pages,
    retention,
    roles,
  ] = await Promise.all([
    import(`../locales/${validLocale}/auth.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/booking.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/common.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/companySettings.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/compliance.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/creditTransactions.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/dashboard.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/errors.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/forms.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/licenseApplications.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/navigation.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/pages.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/retention.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/roles.json`).then(
      (module) => module.default
    ),
  ]);

  return {
    locale: validLocale,
    messages: {
      auth,
      booking,
      common,
      companySettings,
      compliance,
      creditTransactions,
      dashboard,
      errors,
      forms,
      licenseApplications,
      navigation,
      pages,
      retention,
      roles,
    },
  };
});
