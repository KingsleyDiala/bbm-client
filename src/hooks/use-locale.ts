/**
 * Custom hook for managing locale with both localStorage and cookies
 */
'use client';

import { useEffect } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useTranslation } from 'react-i18next';
import { defaultLanguage, languages } from '@/lib/i18n-constants';
import { localeCookies } from '@/utils/cookies';
import { setLocaleCookie } from '@/lib/server-actions/locale';
import { updateApiLocale } from '@/utils/api-core';
import { type SupportedLocale } from '@/utils/translation-helpers';

export function useLocale() {
  const { i18n } = useTranslation();

  // Use localStorage for client-side persistence
  const [, setSelectedLanguage] = useLocalStorage<string>(
    'i18nextLng',
    i18n.language || defaultLanguage
  );

  // Sync cookie with localStorage on mount and language changes
  useEffect(() => {
    const currentLocale = i18n.language as SupportedLocale;
    if (currentLocale && languages.includes(currentLocale)) {
      localeCookies.setLocale(currentLocale);
      // Also ensure API headers are synced on mount
      updateApiLocale(currentLocale);
    }
  }, [i18n.language]);

  // Function to change language with both localStorage and cookie sync
  const changeLanguage = async (locale: SupportedLocale) => {
    try {
      // Update localStorage
      setSelectedLanguage(locale);

      // Update i18n
      await i18n.changeLanguage(locale);

      // Update client-side cookie for immediate use
      localeCookies.setLocale(locale);

      // Update server-side cookie via server action
      await setLocaleCookie(locale);

      // Update API headers for immediate API requests
      updateApiLocale(locale);

      console.log(
        `🌍 Locale changed to: ${locale} (localStorage, i18n, cookies, and API headers updated)`
      );
    } catch (error) {
      console.error('Failed to change language:', error);
    }
  };

  // Get current locale with validation
  const getCurrentLocale = (): SupportedLocale => {
    const currentLang = i18n.language;
    if (currentLang && languages.includes(currentLang)) {
      return currentLang as SupportedLocale;
    }
    return defaultLanguage as SupportedLocale;
  };

  return {
    currentLocale: getCurrentLocale(),
    changeLanguage,
    availableLocales: languages,
  };
}
