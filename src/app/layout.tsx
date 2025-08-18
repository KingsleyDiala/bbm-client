import dynamic from 'next/dynamic';
import { Toaster } from 'react-hot-toast';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/auth-options';
import AuthProvider from '@/app/api/auth/[...nextauth]/auth-provider';
import GlobalDrawer from '@/app/shared/drawer-views/container';
import GlobalModal from '@/app/shared/modal-views/container';
import CustomGlobalModal from '@/app/shared/modal-views/container-custom';
import { ThemeProvider } from '@/app/shared/theme-provider';
import { siteConfig } from '@/config/site.config';
import { inter, lexendDeca } from '@/app/fonts';
import cn from '@/utils/class-names';
import AppProviders from './shared/app-providers';
import LogoutNotificationManager from '@/components/LogoutNotificationManager';
import I18nProvider from '@/components/providers/i18n-provider';
import {
  ModalStackProvider,
  ModalStackContainer,
} from '@/app/shared/modal-views/modal-stack';

const NextProgress = dynamic(() => import('@/components/next-progress'), {
  ssr: false,
});
// styles
import '@/app/globals.css';
import { SonnerToaster } from '@/components/ui/sonner';

export const metadata = {
  title: siteConfig.title,
  description: siteConfig.description,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session: any = await getServerSession(authOptions);

  return (
    <html
      lang="en"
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
        <AuthProvider session={session}>
          <AppProviders>
            <ThemeProvider>
              <I18nProvider>
                <SonnerToaster richColors={true} />
                <NextProgress />
                <ModalStackProvider>
                  <LogoutNotificationManager />
                  {children}
                  <ModalStackContainer />
                  <Toaster />
                  <GlobalDrawer />
                  <GlobalModal />
                  <CustomGlobalModal />
                </ModalStackProvider>
              </I18nProvider>
            </ThemeProvider>
          </AppProviders>
        </AuthProvider>
      </body>
    </html>
  );
}
