'use client';

import { NextIntlClientProvider } from 'next-intl';
import { ReactNode, useState, useEffect, useMemo } from 'react';
import { languages, defaultLanguage } from '@/lib/i18n-constants';

interface I18nProviderProps {
  children: ReactNode;
  messages?: any;
  locale?: string;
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
  const [currentLocale, setCurrentLocale] = useState(
    initialLocale || defaultLanguage
  );
  const [clientMessages, setClientMessages] = useState(messages || {});
  const [isLoading, setIsLoading] = useState(!messages);

  useEffect(() => {
    // If messages are already provided from server, use them
    if (messages) {
      setCurrentLocale(initialLocale || defaultLanguage);
      setClientMessages(messages);
      setIsLoading(false);
      return;
    }

    // Only load messages dynamically if not provided from server
    const cookieLocale = document.cookie
      .split('; ')
      .find((row) => row.startsWith('language='))
      ?.split('=')[1];
    const detectedLocale =
      cookieLocale && languages.includes(cookieLocale)
        ? cookieLocale
        : defaultLanguage;

    setCurrentLocale(detectedLocale);

    // Load all translation namespaces for the detected locale
    Promise.all([
      import(`@/locales/${detectedLocale}/common.json`),
      import(`@/locales/${detectedLocale}/navigation.json`),
      import(`@/locales/${detectedLocale}/auth.json`),
      import(`@/locales/${detectedLocale}/dashboard.json`),
      import(`@/locales/${detectedLocale}/forms.json`),
      import(`@/locales/${detectedLocale}/errors.json`),
      import(`@/locales/${detectedLocale}/pages.json`),
    ])
      .then(([common, navigation, auth, dashboard, forms, errors, pages]) => {
        setClientMessages({
          common: common.default,
          navigation: navigation.default,
          auth: auth.default,
          dashboard: dashboard.default,
          forms: forms.default,
          errors: errors.default,
          pages: pages.default,
        });
        setIsLoading(false);
      })
      .catch((error) => {
        console.warn('Failed to load translations:', error);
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
