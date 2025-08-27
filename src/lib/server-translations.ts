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
// SHARED FORMATTING UTILITIES
// ============================================================================

function createLocaleFormatters(locale: Locale) {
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

    return new Intl.DateTimeFormat(locale, options).format(date);
  };

  // Flexible date formatting with custom options
  const formatDateCustom = (
    date: Date,
    options?: Intl.DateTimeFormatOptions
  ) => {
    return new Intl.DateTimeFormat(locale, options).format(date);
  };

  const formatNumber = (number: number, options?: Intl.NumberFormatOptions) => {
    return new Intl.NumberFormat(locale, options).format(number);
  };

  const formatCurrency = (amount: number, currency = 'EUR') => {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
    }).format(amount);
  };

  const formatRelativeTime = (
    value: number,
    unit: Intl.RelativeTimeFormatUnit
  ) => {
    return new Intl.RelativeTimeFormat(locale).format(value, unit);
  };

  return {
    formatDate,
    formatDateCustom,
    formatNumber,
    formatCurrency,
    formatRelativeTime,
  };
}

// ============================================================================
// TYPE-SAFE SERVER TRANSLATION FUNCTIONS
// ============================================================================

export async function getCommonTranslation(locale?: Locale) {
  const currentLocale = locale || 'de';
  const t = await getTranslations({
    locale: currentLocale,
    namespace: 'common',
  });

  const formatters = createLocaleFormatters(currentLocale);

  return {
    t,
    ...formatters,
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
  const currentLocale = locale || 'de';
  const t = await getTranslations({
    locale: currentLocale,
    namespace: 'forms',
  });

  const formatters = createLocaleFormatters(currentLocale);

  const pluralize = (key: string, count: number, formatNumber?: boolean) => {
    const formattedCount = formatNumber
      ? formatters.formatNumber(count)
      : count.toString();

    return t(key, { count, formattedCount });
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
    ...formatters,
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

  const hasTranslation = (key: string) => {
    try {
      const translation = t(key);
      return translation !== key;
    } catch {
      return false;
    }
  };

  const getTranslationFallback = (keys: string[], defaultValue?: string) => {
    for (const key of keys) {
      try {
        const translation = t(key);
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
  const formatters = createLocaleFormatters(currentLocale);

  return {
    ...formatters,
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
