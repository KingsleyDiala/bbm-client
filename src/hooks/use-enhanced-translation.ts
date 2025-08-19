import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import {
  DateFormatUtils,
  NumberFormatUtils,
  PluralizationUtils,
  DynamicTranslationUtils,
  TranslationValidationUtils,
  type SupportedLocale,
} from '@/utils/translation-helpers';
import {
  type NavigationKeys,
  type CommonKeys,
  type AuthKeys,
  type DashboardKeys,
  type FormsKeys,
  type ErrorKeys,
  type PagesKeys,
} from '@/types/i18n';

// Common translations hook
export const useCommonTranslation = () => {
  const { t: originalT, i18n } = useTranslation('common');
  const locale = (i18n.language || 'de') as SupportedLocale;
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const t = (key: CommonKeys, options?: any): string => {
    // Handle hydration mismatches by providing fallbacks during SSR/hydration
    if (!isHydrated || !i18n.isInitialized) {
      const fallbacks: Record<string, string> = {
        'cancel': 'Abbrechen',
        'save': 'Speichern',
        'edit': 'Bearbeiten',
        'delete': 'Löschen',
        'close': 'Schließen',
        'loading': 'Laden...',
        'error': 'Fehler',
      };
      
      return (fallbacks[key] || key) as string;
    }
    
    return originalT(key, options) as string;
  };

  const formatDate = (date: Date, format?: string) => {
    return DateFormatUtils.formatDate(date, format, locale);
  };

  const formatNumber = (number: number, options?: Intl.NumberFormatOptions) => {
    return NumberFormatUtils.formatNumber(number, locale, options);
  };

  const formatCurrency = (amount: number, currency = 'EUR') => {
    return NumberFormatUtils.formatCurrency(amount, currency, locale);
  };

  return {
    t,
    formatDate,
    formatNumber,
    formatCurrency,
    locale,
    changeLanguage: i18n.changeLanguage,
    isReady: isHydrated && i18n.isInitialized,
  };
};

// Navigation translations hook
export const useNavigationTranslation = () => {
  const { t: originalT, i18n } = useTranslation('navigation');
  const locale = (i18n.language || 'de') as SupportedLocale;
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const t = (key: NavigationKeys, options?: any): string => {
    if (!isHydrated || !i18n.isInitialized) {
      return key as string;
    }
    return originalT(key, options) as string;
  };

  return {
    t,
    locale,
    isReady: isHydrated && i18n.isInitialized,
  };
};

// Forms translations hook
export const useFormsTranslation = () => {
  const { t: originalT, i18n } = useTranslation('forms');
  const locale = (i18n.language || 'de') as SupportedLocale;
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const t = (key: FormsKeys, options?: any): string => {
    if (!isHydrated || !i18n.isInitialized) {
      return key as string;
    }
    return originalT(key, options) as string;
  };

  const formatDate = (date: Date, format?: string) => {
    return DateFormatUtils.formatDate(date, format, locale);
  };

  const formatNumber = (number: number, options?: Intl.NumberFormatOptions) => {
    return NumberFormatUtils.formatNumber(number, locale, options);
  };

  const formatCurrency = (amount: number, currency = 'EUR') => {
    return NumberFormatUtils.formatCurrency(amount, currency, locale);
  };

  const pluralize = (key: string, count: number, formatNumber?: boolean) => {
    return PluralizationUtils.formatPlural(
      originalT,
      key,
      count,
      locale,
      formatNumber
    );
  };

  const interpolate = (
    template: string,
    variables: Record<string, string | number>
  ) => {
    return DynamicTranslationUtils.interpolate(template, variables, locale);
  };

  const hasTranslation = (key: string) => {
    return TranslationValidationUtils.hasTranslation(originalT, key);
  };

  return {
    t,
    formatDate,
    formatNumber,
    formatCurrency,
    pluralize,
    interpolate,
    hasTranslation,
    locale,
    isReady: isHydrated && i18n.isInitialized,
  };
};

// Error translations hook
export const useErrorTranslation = () => {
  const { t: originalT, i18n } = useTranslation('errors');
  const locale = (i18n.language || 'de') as SupportedLocale;
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const t = (key: ErrorKeys, options?: any): string => {
    if (!isHydrated || !i18n.isInitialized) {
      return key as string;
    }
    return originalT(key, options) as string;
  };

  const hasTranslation = (key: string) => {
    return TranslationValidationUtils.hasTranslation(originalT, key);
  };

  const getTranslationFallback = (keys: string[], defaultValue?: string) => {
    return TranslationValidationUtils.getTranslationFallback(
      originalT,
      keys,
      defaultValue
    );
  };

  return {
    t,
    hasTranslation,
    getTranslationFallback,
    locale,
    isReady: isHydrated && i18n.isInitialized,
  };
};

// Auth translations hook
export const useAuthTranslation = () => {
  const { t: originalT, i18n } = useTranslation('auth');
  const locale = (i18n.language || 'de') as SupportedLocale;
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const t = (key: AuthKeys, options?: any): string => {
    // Handle hydration mismatches by providing fallbacks during SSR/hydration
    if (!isHydrated || !i18n.isInitialized) {
      const fallbacks: Record<string, string> = {
        'pages.signIn.subtitle':
          'Willkommen zurück! Bitte melden Sie sich in Ihrem Konto an',
        'pages.signUp.subtitle': 'Erstellen Sie Ihr Konto',
        'pages.forgotPassword.subtitle': 'Passwort zurücksetzen',
        'signIn.title': 'Anmelden',
        'signUp.title': 'Registrieren',
        'forgotPassword.title': 'Passwort vergessen',
      };

      return (fallbacks[key] || key) as string;
    }

    return originalT(key, options) as string;
  };

  return {
    t,
    locale,
    isReady: isHydrated && i18n.isInitialized,
  };
};

// Dashboard translations hook
export const useDashboardTranslation = () => {
  const { t: originalT, i18n } = useTranslation('dashboard');
  const locale = (i18n.language || 'de') as SupportedLocale;
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const t = (key: DashboardKeys, options?: any): string => {
    if (!isHydrated || !i18n.isInitialized) {
      return key as string;
    }
    return originalT(key, options) as string;
  };

  return {
    t,
    locale,
    isReady: isHydrated && i18n.isInitialized,
  };
};

// Pages translations hook
export const usePagesTranslation = () => {
  const { t: originalT, i18n } = useTranslation('pages');
  const locale = (i18n.language || 'de') as SupportedLocale;
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const t = (key: PagesKeys, options?: any): string => {
    if (!isHydrated || !i18n.isInitialized) {
      return key as string;
    }
    return originalT(key, options) as string;
  };

  return {
    t,
    locale,
    isReady: isHydrated && i18n.isInitialized,
  };
};

// Specialized hooks for utilities
export const usePluralization = () => {
  const { t, i18n } = useTranslation('forms');
  const locale = (i18n.language || 'de') as SupportedLocale;

  const pluralize = (key: string, count: number, formatNumber?: boolean) => {
    return PluralizationUtils.formatPlural(t, key, count, locale, formatNumber);
  };

  const getPluralKey = (baseKey: string, count: number) => {
    return PluralizationUtils.getPluralKey(baseKey, count, locale);
  };

  return { pluralize, getPluralKey };
};

export const useDynamicTranslation = () => {
  const { t } = useTranslation('common');
  const { i18n } = useTranslation();
  const locale = (i18n.language || 'de') as SupportedLocale;

  const interpolate = (
    template: string,
    variables: Record<string, string | number>
  ) => {
    return DynamicTranslationUtils.interpolate(template, variables, locale);
  };

  const buildTranslationKey = (...parts: (string | number | undefined)[]) => {
    return DynamicTranslationUtils.buildTranslationKey(...parts);
  };

  const getNestedTranslation = (keyPath: string[], fallback?: string) => {
    return DynamicTranslationUtils.getNestedTranslation(t, keyPath, fallback);
  };

  return {
    interpolate,
    buildTranslationKey,
    getNestedTranslation,
    locale,
  };
};

export const useLocaleFormatting = () => {
  const { i18n } = useTranslation();
  const locale = (i18n.language || 'de') as SupportedLocale;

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
};

export const useTranslationValidation = () => {
  const { t: tCommon } = useTranslation('common');
  const { t: tErrors } = useTranslation('errors');
  const { i18n } = useTranslation();

  // Get stored locale from localStorage if available
  const storedLocale =
    typeof window !== 'undefined' ? localStorage.getItem('i18nextLng') : null;
  const locale = (i18n.language || storedLocale || 'de') as SupportedLocale;

  const hasTranslation = (key: string, namespace?: string) => {
    const tFunc = namespace === 'errors' ? tErrors : tCommon;
    return TranslationValidationUtils.hasTranslation(tFunc, key);
  };

  const validateTranslations = (keys: string[], namespace?: string) => {
    const tFunc = namespace === 'errors' ? tErrors : tCommon;
    return TranslationValidationUtils.validateTranslations(tFunc, keys);
  };

  const getTranslationFallback = (
    keys: string[],
    defaultValue?: string,
    namespace?: string
  ) => {
    const tFunc = namespace === 'errors' ? tErrors : tCommon;
    return TranslationValidationUtils.getTranslationFallback(
      tFunc,
      keys,
      defaultValue
    );
  };

  return {
    hasTranslation,
    validateTranslations,
    getTranslationFallback,
    locale,
  };
};
