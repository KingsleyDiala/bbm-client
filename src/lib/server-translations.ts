// ============================================================================
// SERVER-SIDE TRANSLATION UTILITIES (use in Server Components)
// ============================================================================
//
// This module provides type-safe translation functions for Server Components
// using next-intl's optimized getTranslations function.
//
// Architecture:
// - Server Components: Use these functions (getCommonTranslation, etc.)
// - Client Components: Use hooks from @/hooks/use-translation
// - next-intl: Handles i18n for both server and client
// ============================================================================

import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/request';

// ============================================================================
// TYPE-SAFE SERVER TRANSLATION FUNCTIONS
// ============================================================================

export async function getCommonTranslation(locale?: Locale) {
  const t = await getTranslations({
    locale: locale || 'de',
    namespace: 'common',
  });

  const currentLocale = locale || 'de';

  const formatDate = (date: Date, format?: string) => {
    const options: Intl.DateTimeFormatOptions = {};

    switch (format) {
      case 'short':
        options.dateStyle = 'short';
        break;
      case 'medium':
        options.dateStyle = 'medium';
        break;
      case 'long':
        options.dateStyle = 'long';
        break;
      case 'full':
        options.dateStyle = 'full';
        break;
      default:
        options.year = 'numeric';
        options.month = 'long';
        options.day = 'numeric';
    }

    return new Intl.DateTimeFormat(currentLocale, options).format(date);
  };

  const formatNumber = (number: number, options?: Intl.NumberFormatOptions) => {
    return new Intl.NumberFormat(currentLocale, options).format(number);
  };

  const formatCurrency = (amount: number, currency = 'EUR') => {
    return new Intl.NumberFormat(currentLocale, {
      style: 'currency',
      currency,
    }).format(amount);
  };

  return {
    t,
    formatDate,
    formatNumber,
    formatCurrency,
    locale: currentLocale,
  };
}

export async function getNavigationTranslation(locale?: Locale) {
  const t = await getTranslations({
    locale: locale || 'de',
    namespace: 'navigation',
  });
  return { t, locale: locale || 'de' };
}

export async function getFormsTranslation(locale?: Locale) {
  const t = await getTranslations({
    locale: locale || 'de',
    namespace: 'forms',
  });

  const currentLocale = locale || 'de';

  const formatDate = (date: Date, format?: string) => {
    const options: Intl.DateTimeFormatOptions = {};

    switch (format) {
      case 'short':
        options.dateStyle = 'short';
        break;
      case 'medium':
        options.dateStyle = 'medium';
        break;
      case 'long':
        options.dateStyle = 'long';
        break;
      case 'full':
        options.dateStyle = 'full';
        break;
      default:
        options.year = 'numeric';
        options.month = 'long';
        options.day = 'numeric';
    }

    return new Intl.DateTimeFormat(currentLocale, options).format(date);
  };

  const formatNumber = (number: number, options?: Intl.NumberFormatOptions) => {
    return new Intl.NumberFormat(currentLocale, options).format(number);
  };

  const formatCurrency = (amount: number, currency = 'EUR') => {
    return new Intl.NumberFormat(currentLocale, {
      style: 'currency',
      currency,
    }).format(amount);
  };

  const pluralize = async (
    key: string,
    count: number,
    formatNumber?: boolean
  ) => {
    const formattedCount = formatNumber
      ? new Intl.NumberFormat(currentLocale).format(count)
      : count.toString();

    return t(key as any, { count, formattedCount });
  };

  const interpolate = (
    template: string,
    variables: Record<string, string | number>
  ) => {
    return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      return variables[key]?.toString() || match;
    });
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

export async function getErrorTranslation(locale?: Locale) {
  const t = await getTranslations({
    locale: locale || 'de',
    namespace: 'errors',
  });

  const hasTranslation = async (key: string) => {
    try {
      const translation = t(key as any);
      return translation !== key;
    } catch {
      return false;
    }
  };

  const getTranslationFallback = async (
    keys: string[],
    defaultValue?: string
  ) => {
    for (const key of keys) {
      try {
        const translation = t(key as any);
        if (translation !== key) {
          return translation;
        }
      } catch {
        continue;
      }
    }
    return defaultValue || keys[keys.length - 1];
  };

  return {
    t,
    hasTranslation,
    getTranslationFallback,
    locale: locale || 'de',
  };
}

export async function getAuthTranslation(locale?: Locale) {
  const t = await getTranslations({
    locale: locale || 'de',
    namespace: 'auth',
  });
  return { t, locale: locale || 'de' };
}

export async function getDashboardTranslation(locale?: Locale) {
  const t = await getTranslations({
    locale: locale || 'de',
    namespace: 'dashboard',
  });
  return { t, locale: locale || 'de' };
}

export async function getPagesTranslation(locale?: Locale) {
  const t = await getTranslations({
    locale: locale || 'de',
    namespace: 'pages',
  });
  return { t, locale: locale || 'de' };
}

// ============================================================================
// UTILITY FUNCTIONS FOR SERVER COMPONENTS
// ============================================================================

export async function getServerLocaleFormatting(locale?: Locale) {
  const currentLocale = locale || 'de';

  return {
    formatDate: (date: Date, options?: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(currentLocale, options).format(date),
    formatNumber: (number: number, options?: Intl.NumberFormatOptions) =>
      new Intl.NumberFormat(currentLocale, options).format(number),
    formatCurrency: (amount: number, currency = 'EUR') =>
      new Intl.NumberFormat(currentLocale, {
        style: 'currency',
        currency,
      }).format(amount),
    formatRelativeTime: (value: number, unit: Intl.RelativeTimeFormatUnit) =>
      new Intl.RelativeTimeFormat(currentLocale).format(value, unit),
    locale: currentLocale,
  };
}

// Helper function to get user's preferred locale (from headers, cookies, etc.)
export function getUserLocale(request?: Request): Locale;
export function getUserLocale(headers?: Headers): Locale;
export function getUserLocale(requestOrHeaders?: Request | Headers): Locale {
  if (!requestOrHeaders) return 'de';

  const headers =
    requestOrHeaders instanceof Request
      ? requestOrHeaders.headers
      : requestOrHeaders;

  // Check Accept-Language header
  const acceptLanguage = headers.get('accept-language');
  if (acceptLanguage) {
    // Simple parsing - check if 'en' appears before 'de'
    const languages = acceptLanguage
      .split(',')
      .map((lang) => lang.split(';')[0].trim().substring(0, 2));

    const supportedLang = languages.find((lang) => ['de', 'en'].includes(lang));
    if (supportedLang === 'en' || supportedLang === 'de') {
      return supportedLang as Locale;
    }
  }

  return 'de'; // fallback
}

/*
// USAGE EXAMPLES:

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
  params: { locale: Locale } 
}) {
  const { t, formatDate } = await getCommonTranslation(locale);
  
  return (
    <div>
      <h1>{t('title')}</h1>
      <time>{formatDate(new Date())}</time>
    </div>
  );
}

// Using specific namespace:
export default async function AuthPage() {
  const { t } = await getAuthTranslation('en');
  
  return (
    <form>
      <input placeholder={t('email')} />
      <button>{t('signIn')}</button>
    </form>
  );
}
*/
