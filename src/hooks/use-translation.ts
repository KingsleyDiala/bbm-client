import { useTranslation as useI18nTranslation } from 'react-i18next';
import { TranslationKeys } from '@/types/i18n';

export function useTranslation(namespace?: string) {
  return useI18nTranslation(namespace);
}

export function useTypedTranslation<T extends string = TranslationKeys>() {
  const { t, i18n } = useI18nTranslation();
  
  return {
    t: (key: T, options?: any) => t(key, options),
    i18n,
  };
}

export function useCommonTranslation() {
  return useI18nTranslation('common');
}

export function useAuthTranslation() {
  return useI18nTranslation('auth');
}

export function useNavigationTranslation() {
  return useI18nTranslation('navigation');
}

export function useDashboardTranslation() {
  return useI18nTranslation('dashboard');
}

export function useFormsTranslation() {
  return useI18nTranslation('forms');
}
