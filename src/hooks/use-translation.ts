'use client';

import { useTranslations, useLocale } from 'next-intl';
import { useState, useEffect } from 'react';
import type { Locale } from '@/i18n/request';

// ============================================================================
// CLIENT-SIDE TRANSLATION HOOKS USING NEXT-INTL
// ============================================================================

// Common translations hook - CLIENT ONLY
export const useCommonTranslation = () => {
  const t = useTranslations('common');
  const locale = useLocale() as Locale;

  return {
    t,
    locale,
  };
};

// Navigation translations hook - CLIENT ONLY
export const useNavigationTranslation = () => {
  const t = useTranslations('navigation');
  const locale = useLocale() as Locale;

  return {
    t,
    locale,
  };
};

// Forms translations hook - CLIENT ONLY
export const useFormsTranslation = () => {
  const t = useTranslations('forms');
  const locale = useLocale() as Locale;

  return {
    t,
    locale,
  };
};

// Error translations hook - CLIENT ONLY
export const useErrorTranslation = () => {
  const t = useTranslations('errors');
  const locale = useLocale() as Locale;

  return {
    t,
    locale,
  };
};

// Auth translations hook - CLIENT ONLY
export const useAuthTranslation = () => {
  const t = useTranslations('auth');
  const locale = useLocale() as Locale;

  return {
    t,
    locale,
  };
};

// Dashboard translations hook - CLIENT ONLY
export const useDashboardTranslation = () => {
  const t = useTranslations('dashboard');
  const locale = useLocale() as Locale;

  return {
    t,
    locale,
  };
};

// Pages translations hook - CLIENT ONLY
export const usePagesTranslation = () => {
  const t = useTranslations('pages');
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
  // For cookie-based locale without URL routing, we need to get the current locale differently
  const [currentLocale, setCurrentLocale] = useState<Locale>('de');

  useEffect(() => {
    // Get current locale from cookie
    const cookieLocale = document.cookie
      .split('; ')
      .find((row) => row.startsWith('language='))
      ?.split('=')[1];

    if (cookieLocale && (cookieLocale === 'de' || cookieLocale === 'en')) {
      setCurrentLocale(cookieLocale);
    }
  }, []);

  const changeLanguage = (newLocale: Locale) => {
    // Set cookie
    document.cookie = `language=${newLocale}; path=/; max-age=${
      365 * 24 * 60 * 60
    }; SameSite=lax`;

    // Reload the page to apply the new locale
    window.location.reload();
  };

  return {
    currentLocale,
    changeLanguage,
  };
};
