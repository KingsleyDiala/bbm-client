'use client';

import { NextIntlClientProvider } from 'next-intl';
import { ReactNode, useState, useEffect, useMemo } from 'react';
import { defaultLanguage, type Language } from '@/lib/i18n-constants';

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
  // ALWAYS trust the server-provided locale on initial render
  // The server reads the cookie correctly; we don't need to re-read it on client
  // This prevents hydration mismatches where document.cookie might have stale data
  const currentLocale: Language = (initialLocale as Language) || defaultLanguage;

  const [clientMessages, setClientMessages] = useState(messages || {});
  const [isLoading, setIsLoading] = useState(!messages);

  useEffect(() => {
    // ALWAYS trust server-provided messages and locale
    // The server correctly reads the cookie; document.cookie on client can be stale
    if (messages) {
      setClientMessages(messages);
      setIsLoading(false);
      return;
    }

    // Only load client-side if server didn't provide messages (rare edge case)
    const targetLocale = currentLocale;

    Promise.all([
      import(`@/locales/${targetLocale}/analytics.json`),
      import(`@/locales/${targetLocale}/auth.json`),
      import(`@/locales/${targetLocale}/booking.json`),
      import(`@/locales/${targetLocale}/common.json`),
      import(`@/locales/${targetLocale}/companySettings.json`),
      import(`@/locales/${targetLocale}/compliance.json`),
      import(`@/locales/${targetLocale}/creditTransactions.json`),
      import(`@/locales/${targetLocale}/dashboard.json`),
      import(`@/locales/${targetLocale}/errors.json`),
      import(`@/locales/${targetLocale}/forms.json`),
      import(`@/locales/${targetLocale}/invoice.json`),
      import(`@/locales/${targetLocale}/licenseApplications.json`),
      import(`@/locales/${targetLocale}/navigation.json`),
      import(`@/locales/${targetLocale}/pages.json`),
      import(`@/locales/${targetLocale}/retention.json`),
      import(`@/locales/${targetLocale}/roles.json`),
      import(`@/locales/${targetLocale}/tables.json`),
    ])
      .then(
        ([
          analytics,
          auth,
          booking,
          common,
          companySettings,
          compliance,
          creditTransactions,
          dashboard,
          errors,
          forms,
          invoice,
          licenseApplications,
          navigation,
          pages,
          retention,
          roles,
          tables,
        ]) => {
          setClientMessages({
            analytics: analytics.default,
            auth: auth.default,
            booking: booking.default,
            common: common.default,
            companySettings: companySettings.default,
            compliance: compliance.default,
            creditTransactions: creditTransactions.default,
            dashboard: dashboard.default,
            errors: errors.default,
            forms: forms.default,
            invoice: invoice.default,
            licenseApplications: licenseApplications.default,
            navigation: navigation.default,
            pages: pages.default,
            retention: retention.default,
            roles: roles.default,
            tables: tables.default,
          });
          setIsLoading(false);
        }
      )
      .catch((error) => {
        console.warn('Failed to load translations:', error);
        setIsLoading(false);
      });
  }, [messages, currentLocale]);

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
