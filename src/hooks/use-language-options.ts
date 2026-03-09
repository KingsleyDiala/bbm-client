import { useMemo } from 'react';
import { LANGUAGE_CODES } from '@/config/constants';
import { useFormsTranslation } from '@/hooks/use-translation';

/**
 * Shared hook that builds language multi-select options from LANGUAGE_CODES
 * with translated labels. Used in instructor create/edit and registration forms.
 */
export function useLanguageOptions() {
  const { t: tForms } = useFormsTranslation();

  return useMemo(
    () =>
      LANGUAGE_CODES.map((code) => ({
        value: code,
        name: tForms(`studentRegistration.options.language.${code}` as any),
        label: tForms(`studentRegistration.options.language.${code}` as any),
      })),
    [tForms]
  );
}
