/**
 * Type definitions for next-intl messages
 * This file provides type safety for translation keys
 */

declare global {
  // Use type re-export pattern for type safety
  interface IntlMessages {
    auth: typeof import('../locales/de/auth.json');
    booking: typeof import('../locales/de/booking.json');
    common: typeof import('../locales/de/common.json');
    companySettings: typeof import('../locales/de/companySettings.json');
    compliance: typeof import('../locales/de/compliance.json');
    creditTransactions: typeof import('../locales/de/creditTransactions.json');
    dashboard: typeof import('../locales/de/dashboard.json');
    errors: typeof import('../locales/de/errors.json');
    forms: typeof import('../locales/de/forms.json');
    licenseApplications: typeof import('../locales/de/licenseApplications.json');
    navigation: typeof import('../locales/de/navigation.json');
    pages: typeof import('../locales/de/pages.json');
    retention: typeof import('../locales/de/retention.json');
    roles: typeof import('../locales/de/roles.json');
  }
}

export {};
