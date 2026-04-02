'use client';

import { NextIntlClientProvider } from 'next-intl';
import { ReactNode, useState, useEffect, useMemo } from 'react';
import { defaultLanguage, type Language } from '@/lib/i18n-constants';

/**
 * Dynamically load all locale files for a given locale.
 * Uses dynamic imports with template literals for webpack compatibility.
 */
const loadLocaleMessages = (locale: Language) =>
  Promise.all([
    import(`@/locales/${locale}/analytics.json`),
    import(`@/locales/${locale}/auth.json`),
    import(`@/locales/${locale}/booking.json`),
    import(`@/locales/${locale}/common.json`),
    import(`@/locales/${locale}/companySettings.json`),
    import(`@/locales/${locale}/compliance.json`),
    import(`@/locales/${locale}/contacts.json`),
    import(`@/locales/${locale}/costEstimate.json`),
    import(`@/locales/${locale}/creditTransactions.json`),
    import(`@/locales/${locale}/dashboard.json`),
    import(`@/locales/${locale}/deletionRequests.json`),
    import(`@/locales/${locale}/leaveRequests.json`),
    import(`@/locales/${locale}/email.json`),
    import(`@/locales/${locale}/errors.json`),
    import(`@/locales/${locale}/forms.json`),
    import(`@/locales/${locale}/helpCenter.json`),
    import(`@/locales/${locale}/invoice.json`),
    import(`@/locales/${locale}/licenseApplications.json`),
    import(`@/locales/${locale}/navigation.json`),
    import(`@/locales/${locale}/onboarding.json`),
    import(`@/locales/${locale}/pages.json`),
    import(`@/locales/${locale}/paymentCollection.json`),
    import(`@/locales/${locale}/reconciliation.json`),
    import(`@/locales/${locale}/retention.json`),
    import(`@/locales/${locale}/roles.json`),
    import(`@/locales/${locale}/standalone-invoice.json`),
    import(`@/locales/${locale}/tables.json`),
    import(`@/locales/${locale}/website.json`),
  ]);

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
  const currentLocale: Language =
    (initialLocale as Language) || defaultLanguage;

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
    loadLocaleMessages(currentLocale)
      .then(
        ([
          analytics,
          auth,
          booking,
          common,
          companySettings,
          compliance,
          contacts,
          costEstimate,
          creditTransactions,
          dashboard,
          deletionRequests,
          leaveRequests,
          email,
          errors,
          forms,
          helpCenter,
          invoice,
          licenseApplications,
          navigation,
          onboarding,
          pages,
          paymentCollection,
          reconciliation,
          retention,
          roles,
          standaloneInvoice,
          tables,
          website,
        ]) => {
          setClientMessages({
            analytics: analytics.default,
            auth: auth.default,
            booking: booking.default,
            common: common.default,
            companySettings: companySettings.default,
            compliance: compliance.default,
            contacts: contacts.default,
            costEstimate: costEstimate.default,
            creditTransactions: creditTransactions.default,
            dashboard: dashboard.default,
            deletionRequests: deletionRequests.default,
            leaveRequests: leaveRequests.default,
            email: email.default,
            errors: errors.default,
            forms: forms.default,
            helpCenter: helpCenter.default,
            invoice: invoice.default,
            licenseApplications: licenseApplications.default,
            navigation: navigation.default,
            onboarding: onboarding.default,
            pages: pages.default,
            paymentCollection: paymentCollection.default,
            reconciliation: reconciliation.default,
            retention: retention.default,
            roles: roles.default,
            'standalone-invoice': standaloneInvoice.default,
            tables: tables.default,
            website: website.default,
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
