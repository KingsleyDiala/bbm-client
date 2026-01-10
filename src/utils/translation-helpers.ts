import { format, formatDistanceToNow, isValid, parseISO } from 'date-fns';
import { de, enUS } from 'date-fns/locale';

// Type for translation function
type TranslationFunction = (key: string, options?: any) => string;

// Supported locales
export const SUPPORTED_LOCALES = {
  de: 'de',
  en: 'en',
} as const;

export type SupportedLocale = keyof typeof SUPPORTED_LOCALES;

// Date-fns locale mapping
const DATE_FNS_LOCALES = {
  de: de,
  en: enUS,
};

/**
 * Date formatting utilities with locale support
 */
export class DateFormatUtils {
  private static getDateFnsLocale(locale: SupportedLocale) {
    return DATE_FNS_LOCALES[locale] || DATE_FNS_LOCALES.en;
  }

  /**
   * Format a date with locale support
   */
  static formatDate(
    date: Date | string | number,
    formatStr: string = 'PP',
    locale: SupportedLocale = 'de'
  ): string {
    try {
      const dateObj =
        typeof date === 'string' ? parseISO(date) : new Date(date);
      if (!isValid(dateObj)) {
        return '';
      }
      return format(dateObj, formatStr, {
        locale: this.getDateFnsLocale(locale),
      });
    } catch (error) {
      console.warn('Date formatting error:', error);
      return '';
    }
  }

  /**
   * Format date and time with locale support
   */
  static formatDateTime(
    date: Date | string | number,
    locale: SupportedLocale = 'de'
  ): string {
    return this.formatDate(date, 'PPpp', locale);
  }

  /**
   * Format date only with locale support
   */
  static formatDateOnly(
    date: Date | string | number,
    locale: SupportedLocale = 'de'
  ): string {
    return this.formatDate(date, 'PP', locale);
  }

  /**
   * Format time only with locale support
   */
  static formatTimeOnly(
    date: Date | string | number,
    locale: SupportedLocale = 'de'
  ): string {
    return this.formatDate(date, 'p', locale);
  }

  /**
   * Format relative time (e.g., "2 hours ago")
   */
  static formatRelativeTime(
    date: Date | string | number,
    locale: SupportedLocale = 'de'
  ): string {
    try {
      const dateObj =
        typeof date === 'string' ? parseISO(date) : new Date(date);
      if (!isValid(dateObj)) {
        return '';
      }
      return formatDistanceToNow(dateObj, {
        addSuffix: true,
        locale: this.getDateFnsLocale(locale),
      });
    } catch (error) {
      console.warn('Relative time formatting error:', error);
      return '';
    }
  }

  /**
   * Format date for different contexts
   */
  static formatContextualDate(
    date: Date | string | number,
    context: 'short' | 'medium' | 'long' | 'full',
    locale: SupportedLocale = 'de'
  ): string {
    const formats = {
      short: 'P', // 04/29/1453
      medium: 'PP', // Apr 29, 1453
      long: 'PPP', // April 29th, 1453
      full: 'PPPP', // Friday, April 29th, 1453
    };
    return this.formatDate(date, formats[context], locale);
  }

  /**
   * Calculate age from birthday
   * @param birthday - Birthday as Date object or string (ISO format)
   * @returns Age in years
   */
  static calculateAge(birthday: Date | string): number {
    const birthDate =
      typeof birthday === 'string' ? new Date(birthday) : birthday;
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age;
  }
}

/**
 * Number and currency formatting helpers
 */
export class NumberFormatUtils {
  /**
   * Format number with locale support
   */
  static formatNumber(
    value: number,
    locale: SupportedLocale = 'de',
    options?: Intl.NumberFormatOptions
  ): string {
    try {
      const localeString = locale === 'de' ? 'de-DE' : 'en-US';
      return new Intl.NumberFormat(localeString, options).format(value);
    } catch (error) {
      console.warn('Number formatting error:', error);
      return value.toString();
    }
  }

  /**
   * Format currency with locale support
   */
  static formatCurrency(
    value: number,
    currency: string = 'EUR',
    locale: SupportedLocale = 'de'
  ): string {
    return this.formatNumber(value, locale, {
      style: 'currency',
      currency,
    });
  }

  /**
   * Format percentage with locale support
   */
  static formatPercentage(
    value: number,
    locale: SupportedLocale = 'de',
    minimumFractionDigits: number = 0,
    maximumFractionDigits: number = 2
  ): string {
    return this.formatNumber(value, locale, {
      style: 'percent',
      minimumFractionDigits,
      maximumFractionDigits,
    });
  }

  /**
   * Format decimal number with specific precision
   */
  static formatDecimal(
    value: number,
    locale: SupportedLocale = 'de',
    minimumFractionDigits: number = 2,
    maximumFractionDigits: number = 2
  ): string {
    return this.formatNumber(value, locale, {
      minimumFractionDigits,
      maximumFractionDigits,
    });
  }

  /**
   * Format large numbers with abbreviations (K, M, B)
   */
  static formatCompactNumber(
    value: number,
    locale: SupportedLocale = 'de'
  ): string {
    return this.formatNumber(value, locale, {
      notation: 'compact',
      compactDisplay: 'short',
    });
  }
}

/**
 * Pluralization utilities
 */
export class PluralizationUtils {
  /**
   * Get pluralized translation key based on count
   */
  static getPluralKey(
    baseKey: string,
    count: number,
    locale: SupportedLocale = 'de'
  ): string {
    if (locale === 'de') {
      // German pluralization: 0/1 = singular, >1 = plural
      return count === 1 ? `${baseKey}_one` : `${baseKey}_other`;
    } else {
      // English pluralization: 1 = singular, !=1 = plural
      return count === 1 ? `${baseKey}_one` : `${baseKey}_other`;
    }
  }

  /**
   * Format pluralized text with count
   */
  static formatPlural(
    t: TranslationFunction,
    baseKey: string,
    count: number,
    locale: SupportedLocale = 'de',
    formatNumber: boolean = true
  ): string {
    const pluralKey = this.getPluralKey(baseKey, count, locale);
    const translation = t(pluralKey);
    const formattedCount = formatNumber
      ? NumberFormatUtils.formatNumber(count, locale)
      : count.toString();

    return translation.replace('{{count}}', formattedCount);
  }

  /**
   * Get plural form for specific languages
   */
  static getPluralForm(
    count: number,
    locale: SupportedLocale = 'de'
  ): 'zero' | 'one' | 'two' | 'few' | 'many' | 'other' {
    const rules = new Intl.PluralRules(locale === 'de' ? 'de' : 'en');
    return rules.select(count);
  }
}

/**
 * Dynamic content translation helpers
 */
export class DynamicTranslationUtils {
  /**
   * Interpolate variables in translation strings
   */
  static interpolate(
    template: string,
    variables: Record<string, string | number>,
    locale: SupportedLocale = 'de'
  ): string {
    return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      const value = variables[key];
      if (value === undefined) {
        console.warn(`Missing interpolation variable: ${key}`);
        return match;
      }

      // Format numbers based on locale
      if (typeof value === 'number') {
        return NumberFormatUtils.formatNumber(value, locale);
      }

      return String(value);
    });
  }

  /**
   * Build dynamic translation key from parts
   */
  static buildTranslationKey(
    ...parts: (string | number | undefined)[]
  ): string {
    return parts
      .filter((part) => part !== undefined && part !== null && part !== '')
      .join('.');
  }

  /**
   * Get nested translation with fallback
   */
  static getNestedTranslation(
    t: TranslationFunction,
    keyPath: string[],
    fallback?: string
  ): string {
    const key = keyPath.join('.');
    const translation = t(key);

    // If translation is the same as key, it means no translation was found
    if (translation === key) {
      return fallback || key;
    }

    return translation;
  }

  /**
   * Format translation with context
   */
  static formatWithContext(
    t: TranslationFunction,
    baseKey: string,
    context: string,
    variables?: Record<string, any>
  ): string {
    const contextKey = `${baseKey}_${context}`;
    return t(contextKey, variables);
  }

  /**
   * Get translation with gender context
   */
  static getGenderedTranslation(
    t: TranslationFunction,
    baseKey: string,
    gender: 'male' | 'female' | 'neutral',
    fallback?: string
  ): string {
    const genderKey = `${baseKey}_${gender}`;
    const translation = t(genderKey);

    if (translation === genderKey) {
      return fallback || t(baseKey);
    }

    return translation;
  }
}

/**
 * Translation validation utilities
 */
export class TranslationValidationUtils {
  /**
   * Check if translation key exists
   */
  static hasTranslation(t: TranslationFunction, key: string): boolean {
    const translation = t(key);
    return translation !== key;
  }

  /**
   * Validate translation completeness
   */
  static validateTranslations(
    t: TranslationFunction,
    requiredKeys: string[]
  ): { valid: boolean; missingKeys: string[] } {
    const missingKeys = requiredKeys.filter(
      (key) => !this.hasTranslation(t, key)
    );
    return {
      valid: missingKeys.length === 0,
      missingKeys,
    };
  }

  /**
   * Check if all interpolation variables are present
   */
  static validateInterpolation(
    template: string,
    variables: Record<string, any>
  ): { valid: boolean; missingVariables: string[] } {
    const variablePattern = /\{\{(\w+)\}\}/g;
    const requiredVariables = Array.from(
      template.matchAll(variablePattern),
      (match) => match[1]
    );

    const missingVariables = requiredVariables.filter(
      (variable) => variables[variable] === undefined
    );

    return {
      valid: missingVariables.length === 0,
      missingVariables,
    };
  }

  /**
   * Log translation warnings
   */
  static logTranslationWarnings(
    namespace: string,
    missingKeys: string[]
  ): void {
    if (missingKeys.length > 0) {
      console.warn(
        `Missing translations in namespace "${namespace}":`,
        missingKeys
      );
    }
  }

  /**
   * Get translation fallback chain
   */
  static getTranslationFallback(
    t: TranslationFunction,
    keys: string[],
    defaultValue?: string
  ): string {
    for (const key of keys) {
      if (this.hasTranslation(t, key)) {
        return t(key);
      }
    }
    return defaultValue || keys[0];
  }
}

/**
 * Unified translation helper class
 */
export class TranslationHelpers {
  static date = DateFormatUtils;
  static number = NumberFormatUtils;
  static plural = PluralizationUtils;
  static dynamic = DynamicTranslationUtils;
  static validation = TranslationValidationUtils;

  /**
   * Format a complete date-time string with locale
   */
  static formatDateTime(
    date: Date | string | number,
    locale: SupportedLocale = 'de'
  ): string {
    return DateFormatUtils.formatDateTime(date, locale);
  }

  /**
   * Format currency with default EUR
   */
  static formatPrice(amount: number, locale: SupportedLocale = 'de'): string {
    return NumberFormatUtils.formatCurrency(amount, 'EUR', locale);
  }

  /**
   * Quick pluralization helper
   */
  static pluralize(
    t: TranslationFunction,
    key: string,
    count: number,
    locale: SupportedLocale = 'de'
  ): string {
    return PluralizationUtils.formatPlural(t, key, count, locale);
  }

  /**
   * Safe translation with fallback
   */
  static safeTranslate(
    t: TranslationFunction,
    key: string,
    fallback?: string,
    variables?: Record<string, any>
  ): string {
    try {
      const translation = t(key, variables);
      return translation === key ? fallback || key : translation;
    } catch (error) {
      console.warn('Translation error:', error);
      return fallback || key;
    }
  }
}

/**
 * Training type localization utilities
 * Maps API training type values to localized strings
 */
export const TRAINING_TYPE_KEYS = [
  'THEORY',
  'PRACTICAL',
  'SPECIAL_HIGHWAY',
  'SPECIAL_RURAL',
  'SPECIAL_NIGHT',
  'SIMULATOR',
  'BASIC_DRIVING_TASK',
  'PRACTICE_TYPE1',
  'PRACTICE_TYPE2',
  'MANUAL_TRANSMISSION',
  'MANUAL_COMPETENCY',
  'TEST_DRIVE',
  'OBSERVATION',
  'PRACTICAL_EXERCISE',
  'EXAM_DRIVE',
  'MISSED_LESSON',
  'OTHER',
] as const;

export type TrainingTypeKey = (typeof TRAINING_TYPE_KEYS)[number];

// Generic type for any translation function
type AnyTranslationFn = (key: any, options?: any) => string;

/**
 * Get localized training type name
 * @param type - The training type from API (e.g., 'THEORY', 'PRACTICAL', 'SPECIAL_HIGHWAY')
 * @param t - Translation function from useTranslations('common') or similar
 * @returns Localized training type name
 */
export function getLocalizedTrainingType(
  type: string | undefined | null,
  t: AnyTranslationFn
): string {
  if (!type) return '';

  // Check if it's a known training type key
  if (TRAINING_TYPE_KEYS.includes(type as TrainingTypeKey)) {
    return t(`trainingTypes.${type}`);
  }

  // Return original value if no mapping found
  return type;
}

// Compliance Document Type keys matching ComplianceDocumentType enum
export const COMPLIANCE_DOCUMENT_TYPE_KEYS = [
  'FIRST_AID',
  'EYE_TEST_GROUP1',
  'EYE_TEST_GROUP2',
  'MEDICAL_EXAM',
  'BIOMETRIC_PHOTO',
] as const;

export type ComplianceDocumentTypeKey =
  (typeof COMPLIANCE_DOCUMENT_TYPE_KEYS)[number];

/**
 * Get localized compliance document type name
 * @param type - The compliance document type from API (e.g., 'FIRST_AID', 'EYE_TEST_GROUP1')
 * @param t - Translation function from useTranslations('common') or similar
 * @returns Localized compliance document type name
 */
export function getLocalizedComplianceDocumentType(
  type: string | undefined | null,
  t: AnyTranslationFn
): string {
  if (!type) return '';

  // Check if it's a known compliance document type key
  if (
    COMPLIANCE_DOCUMENT_TYPE_KEYS.includes(type as ComplianceDocumentTypeKey)
  ) {
    return t(`complianceDocumentTypes.${type}`);
  }

  // Return original value if no mapping found
  return type;
}

// Price List Entry Type Category keys matching PriceListProductsCategory enum
export const PRICE_LIST_CATEGORY_KEYS = [
  'THEORY',
  'PRACTICE',
  'EXAM',
  'SPECIAL_TRIP',
  'FEE',
  'MISSING',
  'MATERIAL',
  'OTHER',
] as const;

export type PriceListCategoryKey = (typeof PRICE_LIST_CATEGORY_KEYS)[number];

/**
 * Get localized price list entry type category name
 * @param category - The price list category from API (e.g., 'THEORY', 'PRACTICE', 'EXAM')
 * @param t - Translation function from useTranslations('common') or similar
 * @returns Localized category name
 */
export function getLocalizedPriceListCategory(
  category: string | undefined | null,
  t: AnyTranslationFn
): string {
  if (!category) return '';

  // Check if it's a known price list category key
  if (PRICE_LIST_CATEGORY_KEYS.includes(category as PriceListCategoryKey)) {
    return t(`priceListCategories.${category}`);
  }

  // Return original value if no mapping found
  return category;
}

// Export default instance for convenience
export default TranslationHelpers;
