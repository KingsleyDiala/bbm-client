import { languages } from '@/lib/i18n-constants';

/**
 * Get available languages
 */
export function getAvailableLanguages(): string[] {
  return [...languages];
}

/**
 * Check if language is RTL
 */
export function isRTL(language?: string): boolean {
  const lng = language || 'de'; // Default fallback
  const rtlLanguages = ['ar', 'he', 'fa', 'ur'];
  return rtlLanguages.includes(lng);
}

/**
 * Get language direction
 */
export function getLanguageDirection(language?: string): 'ltr' | 'rtl' {
  return isRTL(language) ? 'rtl' : 'ltr';
}

/**
 * Format number according to current locale
 */
export function formatNumber(
  value: number,
  locale = 'de',
  options?: Intl.NumberFormatOptions
): string {
  return new Intl.NumberFormat(locale, options).format(value);
}

/**
 * Format currency according to current locale
 */
export function formatCurrency(
  value: number,
  locale = 'de',
  currency = 'EUR'
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(value);
}

/**
 * Format date according to current locale
 */
export function formatDate(
  date: Date,
  locale = 'de',
  options?: Intl.DateTimeFormatOptions
): string {
  return new Intl.DateTimeFormat(locale, options).format(date);
}

/**
 * Check if a locale is supported
 */
export function isLocaleSupported(locale: string): boolean {
  return languages.includes(locale);
}

/**
 * Get normalized locale (fallback to default if not supported)
 */
export function getNormalizedLocale(locale?: string): string {
  if (!locale) return 'de';
  return isLocaleSupported(locale) ? locale : 'de';
}

/**
 * Format percentage according to current locale
 */
export function formatPercentage(
  value: number,
  locale = 'de',
  minimumFractionDigits = 0,
  maximumFractionDigits = 2
): string {
  return new Intl.NumberFormat(locale, {
    style: 'percent',
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(value / 100);
}
