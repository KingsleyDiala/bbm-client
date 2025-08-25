import i18n from '@/lib/i18n';
import { languages } from '@/lib/i18n-constants';

/**
 * Get current language
 */
export function getCurrentLanguage(): string {
  return i18n.language;
}

/**
 * Change language programmatically
 */
export async function changeLanguage(language: string): Promise<void> {
  await i18n.changeLanguage(language);
}

/**
 * Get available languages
 */
export function getAvailableLanguages(): string[] {
  const supportedLngs = i18n.options.supportedLngs;
  if (Array.isArray(supportedLngs)) {
    return supportedLngs.filter(
      (lng): lng is string => typeof lng === 'string' && lng !== 'cimode'
    );
  }
  return [...languages]; // fallback to our configured languages
}

/**
 * Check if language is RTL
 */
export function isRTL(language?: string): boolean {
  const lng = language || getCurrentLanguage();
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
  number: number,
  options?: Intl.NumberFormatOptions,
  language?: string
): string {
  const lng = language || getCurrentLanguage();
  return new Intl.NumberFormat(lng, options).format(number);
}

/**
 * Format date according to current locale
 */
export function formatDate(
  date: Date,
  options?: Intl.DateTimeFormatOptions,
  language?: string
): string {
  const lng = language || getCurrentLanguage();
  return new Intl.DateTimeFormat(lng, options).format(date);
}

/**
 * Format currency according to current locale
 */
export function formatCurrency(
  amount: number,
  currency: string = 'EUR',
  language?: string
): string {
  const lng = language || getCurrentLanguage();
  return new Intl.NumberFormat(lng, {
    style: 'currency',
    currency,
  }).format(amount);
}
