import { createInstance } from 'i18next';
import resourcesToBackend from 'i18next-resources-to-backend';
import { localeCookies } from '@/utils/cookies';
import {
  DateFormatUtils,
  NumberFormatUtils,
  PluralizationUtils,
  DynamicTranslationUtils,
  TranslationValidationUtils,
  type SupportedLocale,
} from '@/utils/translation-helpers';
import {
  type CommonKeys,
  type NavigationKeys,
  type FormsKeys,
  type ErrorKeys,
  type AuthKeys,
  type DashboardKeys,
  type PagesKeys,
} from '@/types/i18n';
import { languages } from './i18n-server';

// ============================================================================
// SERVER-SIDE TRANSLATION UTILITIES (use in Server Components)
// ============================================================================
//
// This module provides type-safe translation functions for Server Components.
// Server Components can use these async functions to get translations without
// needing React hooks or client-side state management.
//
// Architecture:
// - Server Components: Use these async functions (getCommonTranslation, etc.)
// - Client Components: Use hooks from @/hooks/use-translation (useCommonTranslation, etc.)
// - i18n Provider: Simplified client-only provider for React Context
// ============================================================================

// Initialize i18n instance for server-side usage
const initI18next = async (lng: SupportedLocale, ns: string) => {
  const i18nInstance = createInstance();

  await i18nInstance
    .use(
      resourcesToBackend((language: string, namespace: string) => {
        // Make sure the path matches the actual file structure
        return import(`../locales/${language}/${namespace}.json`);
      })
    )
    .init({
      lng,
      fallbackLng: 'de',
      supportedLngs: languages,
      ns: [ns], // Explicitly set only the namespace we want
      defaultNS: ns,
      fallbackNS: false, // Disable fallback to prevent loading unwanted namespaces
      interpolation: {
        escapeValue: false,
      },
      debug: false,
      // Prevent loading default translation namespace
      load: 'currentOnly',
      initImmediate: false,
    });

  // Wait for resources to load
  await i18nInstance.loadLanguages([lng]);
  await i18nInstance.loadNamespaces([ns]);

  return i18nInstance;
};

// Generic server translation function
async function getServerTranslation<T extends string>(
  namespace: string,
  locale: SupportedLocale = 'de'
) {
  const i18nextInstance = await initI18next(locale, namespace);

  return {
    t: (key: T, options?: any): string => {
      return i18nextInstance.t(key, options) as string;
    },
    locale,
  };
}

// ============================================================================
// TYPE-SAFE SERVER TRANSLATION FUNCTIONS
// ============================================================================

export async function getCommonTranslation(locale: SupportedLocale = 'de') {
  const { t, locale: currentLocale } = await getServerTranslation<CommonKeys>(
    'common',
    locale
  );

  const formatDate = (date: Date, format?: string) => {
    return DateFormatUtils.formatDate(date, format, currentLocale);
  };

  const formatNumber = (number: number, options?: Intl.NumberFormatOptions) => {
    return NumberFormatUtils.formatNumber(number, currentLocale, options);
  };

  const formatCurrency = (amount: number, currency = 'EUR') => {
    return NumberFormatUtils.formatCurrency(amount, currency, currentLocale);
  };

  return {
    t,
    formatDate,
    formatNumber,
    formatCurrency,
    locale: currentLocale,
  };
}

export async function getNavigationTranslation(locale: SupportedLocale = 'de') {
  return await getServerTranslation<NavigationKeys>('navigation', locale);
}

export async function getFormsTranslation(locale: SupportedLocale = 'de') {
  const { t, locale: currentLocale } = await getServerTranslation<FormsKeys>(
    'forms',
    locale
  );

  const formatDate = (date: Date, format?: string) => {
    return DateFormatUtils.formatDate(date, format, currentLocale);
  };

  const formatNumber = (number: number, options?: Intl.NumberFormatOptions) => {
    return NumberFormatUtils.formatNumber(number, currentLocale, options);
  };

  const formatCurrency = (amount: number, currency = 'EUR') => {
    return NumberFormatUtils.formatCurrency(amount, currency, currentLocale);
  };

  const pluralize = async (
    key: string,
    count: number,
    formatNumber?: boolean
  ) => {
    const i18nextInstance = await initI18next(currentLocale, 'forms');
    return PluralizationUtils.formatPlural(
      i18nextInstance.t.bind(i18nextInstance),
      key,
      count,
      currentLocale,
      formatNumber
    );
  };

  const interpolate = (
    template: string,
    variables: Record<string, string | number>
  ) => {
    return DynamicTranslationUtils.interpolate(
      template,
      variables,
      currentLocale
    );
  };

  return {
    t,
    formatDate,
    formatNumber,
    formatCurrency,
    pluralize,
    interpolate,
    locale: currentLocale,
  };
}

export async function getErrorTranslation(locale: SupportedLocale = 'de') {
  const { t, locale: currentLocale } = await getServerTranslation<ErrorKeys>(
    'errors',
    locale
  );

  const hasTranslation = async (key: string) => {
    const i18nextInstance = await initI18next(currentLocale, 'errors');
    return TranslationValidationUtils.hasTranslation(
      i18nextInstance.t.bind(i18nextInstance),
      key
    );
  };

  const getTranslationFallback = async (
    keys: string[],
    defaultValue?: string
  ) => {
    const i18nextInstance = await initI18next(currentLocale, 'errors');
    return TranslationValidationUtils.getTranslationFallback(
      i18nextInstance.t.bind(i18nextInstance),
      keys,
      defaultValue
    );
  };

  return {
    t,
    hasTranslation,
    getTranslationFallback,
    locale: currentLocale,
  };
}

export async function getAuthTranslation(locale?: SupportedLocale) {
  // If no locale specified, use the default that matches client configuration
  const selectedLocale = locale || 'de';
  const { t, locale: currentLocale } = await getServerTranslation<AuthKeys>(
    'auth',
    selectedLocale
  );

  return { t, locale: currentLocale };
}

export async function getDashboardTranslation(locale: SupportedLocale = 'de') {
  return await getServerTranslation<DashboardKeys>('dashboard', locale);
}

export async function getPagesTranslation(locale: SupportedLocale = 'de') {
  return await getServerTranslation<PagesKeys>('pages', locale);
}

// ============================================================================
// UTILITY FUNCTIONS FOR SERVER COMPONENTS
// ============================================================================

export async function getServerLocaleFormatting(
  locale: SupportedLocale = 'de'
) {
  const formatDate = (date: Date, format?: string) => {
    return DateFormatUtils.formatDate(date, format, locale);
  };

  const formatNumber = (number: number, options?: Intl.NumberFormatOptions) => {
    return NumberFormatUtils.formatNumber(number, locale, options);
  };

  const formatCurrency = (amount: number, currency = 'EUR') => {
    return NumberFormatUtils.formatCurrency(amount, currency, locale);
  };

  const formatPercentage = (
    value: number,
    minimumFractionDigits?: number,
    maximumFractionDigits?: number
  ) => {
    return NumberFormatUtils.formatPercentage(
      value,
      locale,
      minimumFractionDigits,
      maximumFractionDigits
    );
  };

  return {
    formatDate,
    formatNumber,
    formatCurrency,
    formatPercentage,
    locale,
  };
}

// Helper function to get user's preferred locale (from headers, cookies, etc.)
export function getUserLocale(request?: Request): SupportedLocale;
export function getUserLocale(headers?: Headers): SupportedLocale;
export function getUserLocale(
  requestOrHeaders?: Request | Headers
): SupportedLocale {
  // Handle Headers object directly
  if (
    requestOrHeaders &&
    'get' in requestOrHeaders &&
    !('url' in requestOrHeaders)
  ) {
    const headers = requestOrHeaders as Headers;

    // Try to get locale from cookie
    const cookieHeader = headers.get('cookie');
    if (cookieHeader) {
      const cookies = cookieHeader.split(';');
      const localeEQ = 'bbm-locale=';

      for (let cookie of cookies) {
        cookie = cookie.trim();
        if (cookie.indexOf(localeEQ) === 0) {
          const locale = cookie.substring(localeEQ.length);
          if (languages.includes(locale)) {
            return locale as SupportedLocale;
          }
        }
      }
    }

    // Fallback to Accept-Language header
    const acceptLanguage = headers.get('accept-language');
    if (acceptLanguage?.includes('en')) {
      return 'en';
    }

    return 'de';
  }

  // Handle Request object
  if (requestOrHeaders && 'headers' in requestOrHeaders) {
    const request = requestOrHeaders as Request;
    const cookieLocale = localeCookies.getLocaleFromRequest(request);
    if (cookieLocale && languages.includes(cookieLocale)) {
      return cookieLocale;
    }

    // Fallback to Accept-Language header
    const acceptLanguage = request.headers.get('accept-language');
    if (acceptLanguage?.includes('en')) {
      return 'en';
    }
  }

  // Default fallback to match client
  return 'de';
} // Example usage in Server Components:
/*
// In a Server Component:
export default async function MyServerComponent() {
  const { t } = await getCommonTranslation('de');
  
  return (
    <div>
      <h1>{t('title')}</h1>
      <p>{t('description')}</p>
    </div>
  );
}

// With dynamic locale:
export default async function MyServerComponent({ 
  params: { locale } 
}: { 
  params: { locale: SupportedLocale } 
}) {
  const { t, formatDate } = await getCommonTranslation(locale);
  
  return (
    <div>
      <h1>{t('title')}</h1>
      <time>{formatDate(new Date())}</time>
    </div>
  );
}
*/
