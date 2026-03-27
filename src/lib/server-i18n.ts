import { cookies } from 'next/headers';
import {
  defaultLanguage,
  languages,
  type Language,
} from '@/lib/i18n-constants';
import { LOCALE_COOKIE_NAME } from '@/utils/cookies';

/**
 * Get the current locale from cookies on the server side
 */
export async function getServerSideLocale(): Promise<Language> {
  const cookieStore = await cookies();
  const locale = cookieStore.get(LOCALE_COOKIE_NAME)?.value;

  if (locale && languages.includes(locale as Language)) {
    return locale as Language;
  }

  return defaultLanguage;
}

/**
 * Load messages for a specific locale on the server side
 */
export async function getServerSideMessages(locale: Language) {
  try {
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
      email,
      errors,
      forms,
      helpCenter,
      invoice,
      licenseApplications,
      navigation,
      onboarding,
      pages,
      paymentCollection,
      reconciliation,
      retention,
      roles,
      standaloneInvoice,
      tables,
      website,
    ] = await Promise.all([
      import(`../locales/${locale}/analytics.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/auth.json`).then((module) => module.default),
      import(`../locales/${locale}/booking.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/common.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/companySettings.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/compliance.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/contacts.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/costEstimate.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/creditTransactions.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/dashboard.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/deletionRequests.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/leaveRequests.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/email.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/errors.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/forms.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/helpCenter.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/invoice.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/licenseApplications.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/navigation.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/onboarding.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/pages.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/paymentCollection.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/reconciliation.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/retention.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/roles.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/standalone-invoice.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/tables.json`).then(
        (module) => module.default
      ),
      import(`../locales/${locale}/website.json`).then(
        (module) => module.default
      ),
    ]);

    return {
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
      email,
      errors,
      forms,
      helpCenter,
      invoice,
      licenseApplications,
      navigation,
      onboarding,
      pages,
      paymentCollection,
      reconciliation,
      retention,
      roles,
      'standalone-invoice': standaloneInvoice,
      tables,
      website,
    };
  } catch (error) {
    console.warn(`Failed to load messages for locale ${locale}:`, error);

    // Fallback to default language
    if (locale !== defaultLanguage) {
      return getServerSideMessages(defaultLanguage);
    }

    // If default language also fails, return empty object
    return {
      analytics: {},
      auth: {},
      booking: {},
      common: {},
      companySettings: {},
      compliance: {},
      contacts: {},
      costEstimate: {},
      creditTransactions: {},
      dashboard: {},
      deletionRequests: {},
      leaveRequests: {},
      email: {},
      errors: {},
      forms: {},
      helpCenter: {},
      invoice: {},
      licenseApplications: {},
      navigation: {},
      onboarding: {},
      pages: {},
      paymentCollection: {},
      reconciliation: {},
      retention: {},
      roles: {},
      'standalone-invoice': {},
      tables: {},
      website: {},
    };
  }
}
