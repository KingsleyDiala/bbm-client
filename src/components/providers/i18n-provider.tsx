'use client';

import { NextIntlClientProvider } from 'next-intl';
import { ReactNode, useState, useEffect, useMemo } from 'react';
import {
  languages,
  defaultLanguage,
  type Language,
} from '@/lib/i18n-constants';

interface I18nProviderProps {
  children: ReactNode;
  messages?: any;
  locale?: string;
}

/**
 * Get current locale from cookie
 */
function getLocaleFromCookie(): Language {
  if (typeof document === 'undefined') return defaultLanguage;

  const cookieLocale = document.cookie
    .split('; ')
    .find((row) => row.startsWith('language='))
    ?.split('=')[1];

  if (cookieLocale && languages.includes(cookieLocale as Language)) {
    return cookieLocale as Language;
  }

  return defaultLanguage;
}

/**
 * Next-Intl Provider for Client Components
 *
 * This provider handles client-side translation context using next-intl.
 * It works with cookie-based locale detection without URL routing.
 */
export default function I18nProvider({
  children,
  messages,
  locale: initialLocale,
}: I18nProviderProps) {
  // Initialize with server-provided locale or detect from cookie
  const [currentLocale, setCurrentLocale] = useState<Language>(() => {
    // During SSR, use server-provided locale
    if (typeof window === 'undefined') {
      return (initialLocale as Language) || defaultLanguage;
    }
    // On client, check cookie first (in case of page reload after language change)
    return getLocaleFromCookie();
  });

  const [clientMessages, setClientMessages] = useState(messages || {});
  const [isLoading, setIsLoading] = useState(!messages);

  useEffect(() => {
    // Get the current locale from cookie (handles post-reload state)
    const cookieLocale = getLocaleFromCookie();

    // If server provided messages and locales match, use them
    if (messages && initialLocale === cookieLocale) {
      setCurrentLocale(cookieLocale);
      setClientMessages(messages);
      setIsLoading(false);
      return;
    }

    // If cookie locale differs from initial (user changed language), reload messages
    const targetLocale = cookieLocale;
    setCurrentLocale(targetLocale);

    // Load all translation namespaces for the detected locale
    Promise.all([
      import(`@/locales/${targetLocale}/common.json`),
      import(`@/locales/${targetLocale}/navigation.json`),
      import(`@/locales/${targetLocale}/auth.json`),
      import(`@/locales/${targetLocale}/booking.json`),
      import(`@/locales/${targetLocale}/compliance.json`),
      import(`@/locales/${targetLocale}/creditTransactions.json`),
      import(`@/locales/${targetLocale}/dashboard.json`),
      import(`@/locales/${targetLocale}/forms.json`),
      import(`@/locales/${targetLocale}/errors.json`),
      import(`@/locales/${targetLocale}/pages.json`),
      import(`@/locales/${targetLocale}/licenseApplications.json`),
      import(`@/locales/${targetLocale}/companySettings.json`),
    ])
      .then(
        ([
          common,
          navigation,
          auth,
          booking,
          compliance,
          creditTransactions,
          dashboard,
          forms,
          errors,
          pages,
          licenseApplications,
          companySettings,
        ]) => {
          setClientMessages({
            common: common.default,
            navigation: navigation.default,
            auth: auth.default,
            booking: booking.default,
            compliance: compliance.default,
            creditTransactions: creditTransactions.default,
            dashboard: dashboard.default,
            forms: forms.default,
            errors: errors.default,
            pages: pages.default,
            licenseApplications: licenseApplications.default,
            companySettings: companySettings.default,
          });
          setIsLoading(false);
        }
      )
      .catch((error) => {
        console.warn('Failed to load translations:', error);
        // Fallback to provided messages if available
        if (messages) {
          setClientMessages(messages);
        }
        setIsLoading(false);
      });
  }, [messages, initialLocale]);

  // Memoize the provider props to prevent unnecessary re-renders
  const providerProps = useMemo(
    () => ({
      locale: currentLocale,
      messages: clientMessages,
      timeZone: 'Europe/Berlin' as const,
    }),
    [currentLocale, clientMessages]
  );

  // Always render the provider, but with empty messages if loading
  return (
    <NextIntlClientProvider
      locale={providerProps.locale}
      messages={providerProps.messages}
      timeZone={providerProps.timeZone}
    >
      {isLoading ? <div>{children}</div> : children}
    </NextIntlClientProvider>
  );
}
