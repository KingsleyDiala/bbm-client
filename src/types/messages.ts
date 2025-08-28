/**
 * Type definitions for next-intl messages
 * This file provides type safety for translation keys
 */

declare global {
  // Use type re-export pattern for type safety
  interface IntlMessages {
    auth: typeof import('../locales/de/auth.json');
    common: typeof import('../locales/de/common.json');
    dashboard: typeof import('../locales/de/dashboard.json');
    errors: typeof import('../locales/de/errors.json');
    forms: typeof import('../locales/de/forms.json');
    navigation: typeof import('../locales/de/navigation.json');
    pages: typeof import('../locales/de/pages.json');
  }
}

export {};
