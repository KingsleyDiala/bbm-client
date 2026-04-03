import nextDynamic from 'next/dynamic';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/lib/auth-context';
import GlobalDrawer from '@/app/shared/drawer-views/container';
import GlobalModal from '@/app/shared/modal-views/container';
import CustomGlobalModal from '@/app/shared/modal-views/container-custom';
import { ThemeProvider } from '@/app/shared/theme-provider';
import { siteConfig } from '@/config/site.config';
import { inter, lexendDeca } from '@/app/fonts';
import cn from '@/utils/class-names';
import AppProviders from './shared/app-providers';
import LogoutNotificationManager from '@/components/LogoutNotificationManager';
import WebPushListener from '@/components/WebPushListener';
import I18nProvider from '@/components/providers/i18n-provider';
import { getServerSideLocale, getServerSideMessages } from '@/lib/server-i18n';
import {
  ModalStackProvider,
  ModalStackContainer,
} from '@/app/shared/modal-views/modal-stack';
import { BlockedTransactionProvider } from '@/hooks/use-blocked-transaction';

const NextProgress = nextDynamic(() => import('@/components/next-progress'), {
  ssr: false,
});
// styles
import '@/app/globals.css';
import { SonnerToaster } from '@/components/ui/sonner';

export const metadata = {
  title: siteConfig.title,
  description: siteConfig.description,
  icons: {
    icon: [
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
};

// Force dynamic rendering to ensure cookies are read fresh on each request
export const dynamic = 'force-dynamic';

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Get locale and messages on the server side
  const locale = await getServerSideLocale();
  const messages = await getServerSideMessages(locale);

  return (
    <html
      lang={locale}
      dir="ltr"
      // required this one for next-themes, remove it if you are not using next-theme
      suppressHydrationWarning
    >
      <body
        // to prevent any warning that is caused by third party extensions like Grammarly
        suppressHydrationWarning
        className={cn(
          inter.variable,
          lexendDeca.variable,
          'font-inter dark:bg-gray-0'
        )}
      >
        <AuthProvider>
          <I18nProvider messages={messages} locale={locale}>
            <AppProviders>
              <ThemeProvider>
                <SonnerToaster richColors={true} />
                <NextProgress />
                <ModalStackProvider>
                  <BlockedTransactionProvider>
                    <LogoutNotificationManager />
                    <WebPushListener />
                    {children}
                    <ModalStackContainer />
                    <Toaster />
                    <GlobalDrawer />
                    <GlobalModal />
                    <CustomGlobalModal />
                  </BlockedTransactionProvider>
                </ModalStackProvider>
              </ThemeProvider>
            </AppProviders>
          </I18nProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
