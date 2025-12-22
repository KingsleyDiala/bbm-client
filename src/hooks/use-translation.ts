'use client';

import { useTranslations, useLocale } from 'next-intl';
import type { Locale } from '@/i18n/request';
import type {
  CommonTranslationFn,
  AuthTranslationFn,
  DashboardTranslationFn,
  ErrorsTranslationFn,
  FormsTranslationFn,
  NavigationTranslationFn,
  PagesTranslationFn,
} from '@/types/i18n';

// Re-export the TableTranslationFn for easier access
export type { TableTranslationFn, CommonTranslationFn } from '@/types/i18n';

// ============================================================================
// TYPE-SAFE CLIENT-SIDE TRANSLATION HOOKS USING NEXT-INTL
// ============================================================================

// Common translations hook - CLIENT ONLY (Type-safe)
export const useCommonTranslation = () => {
  const t = useTranslations('common') as CommonTranslationFn;
  const locale = useLocale() as Locale;

  return {
    t,
    locale,
  };
};

// Navigation translations hook - CLIENT ONLY (Type-safe)
export const useNavigationTranslation = () => {
  const t = useTranslations('navigation') as NavigationTranslationFn;
  const locale = useLocale() as Locale;

  return {
    t,
    locale,
  };
};

// Forms translations hook - CLIENT ONLY (Type-safe)
export const useFormsTranslation = () => {
  const t = useTranslations('forms') as FormsTranslationFn;
  const locale = useLocale() as Locale;

  return {
    t,
    locale,
  };
};

// Error translations hook - CLIENT ONLY (Type-safe)
export const useErrorTranslation = () => {
  const t = useTranslations('errors') as ErrorsTranslationFn;
  const locale = useLocale() as Locale;

  return {
    t,
    locale,
  };
};

// Auth translations hook - CLIENT ONLY (Type-safe)
export const useAuthTranslation = () => {
  const t = useTranslations('auth') as AuthTranslationFn;
  const locale = useLocale() as Locale;

  return {
    t,
    locale,
  };
};

// Dashboard translations hook - CLIENT ONLY (Type-safe)
export const useDashboardTranslation = () => {
  const t = useTranslations('dashboard') as DashboardTranslationFn;
  const locale = useLocale() as Locale;

  return {
    t,
    locale,
  };
};

// Pages translations hook - CLIENT ONLY (Type-safe)
export const usePagesTranslation = () => {
  const t = useTranslations('pages') as PagesTranslationFn;
  const locale = useLocale() as Locale;

  return {
    t,
    locale,
  };
};

// Credit Transactions translations hook - CLIENT ONLY
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const useCreditTransactionsTranslation = () => {
  const t = useTranslations('creditTransactions') as (key: string) => string;
  const locale = useLocale() as Locale;

  return {
    t,
    locale,
  };
};

// Locale formatting utilities
export const useLocaleFormatting = () => {
  const locale = useLocale() as Locale;

  const formatDate = (date: Date, options?: Intl.DateTimeFormatOptions) => {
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

  const formatPercentage = (
    value: number,
    minimumFractionDigits = 0,
    maximumFractionDigits = 2
  ) => {
    return new Intl.NumberFormat(locale, {
      style: 'percent',
      minimumFractionDigits,
      maximumFractionDigits,
    }).format(value / 100);
  };

  return {
    formatDate,
    formatNumber,
    formatCurrency,
    formatPercentage,
    locale,
  };
};

// Language switching functionality
export const useLanguageSwitcher = () => {
  const locale = useLocale() as Locale;

  const changeLanguage = async (newLocale: Locale) => {
    // Import and call the server action to set the cookie
    const { setLocaleCookie } = await import('@/lib/server-actions/locale');
    await setLocaleCookie(newLocale);

    // Also set cookie client-side as backup
    document.cookie = `language=${newLocale}; path=/; max-age=${
      365 * 24 * 60 * 60
    }; SameSite=lax`;

    // Hard reload to ensure server picks up the new cookie
    window.location.href = window.location.href;
  };

  return {
    currentLocale: locale,
    changeLanguage,
  };
};
