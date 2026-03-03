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
    analytics,
    auth,
    booking,
    common,
    companySettings,
    compliance,
    contacts,
    costEstimate,
    creditTransactions,
    dashboard,
    deletionRequests,
    leaveRequests,
    errors,
    forms,
    helpCenter,
    invoice,
    licenseApplications,
    navigation,
    onboarding,
    pages,
    retention,
    roles,
    standaloneInvoice,
    tables,
  ] = await Promise.all([
    import(`../locales/${validLocale}/analytics.json`).then(
      (module) => module.default
    ),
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
    import(`../locales/${validLocale}/contacts.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/costEstimate.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/creditTransactions.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/dashboard.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/deletionRequests.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/leaveRequests.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/errors.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/forms.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/helpCenter.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/invoice.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/licenseApplications.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/navigation.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/onboarding.json`).then(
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
    import(`../locales/${validLocale}/standalone-invoice.json`).then(
      (module) => module.default
    ),
    import(`../locales/${validLocale}/tables.json`).then(
      (module) => module.default
    ),
  ]);

  return {
    locale: validLocale,
    messages: {
      analytics,
      auth,
      booking,
      common,
      companySettings,
      compliance,
      contacts,
      costEstimate,
      creditTransactions,
      dashboard,
      deletionRequests,
      leaveRequests,
      errors,
      forms,
      helpCenter,
      invoice,
      licenseApplications,
      navigation,
      onboarding,
      pages,
      retention,
      roles,
      'standalone-invoice': standaloneInvoice,
      tables,
    },
  };
});
