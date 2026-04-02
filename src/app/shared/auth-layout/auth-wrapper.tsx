'use client';

import Link from 'next/link';
import { routes } from '@/config/routes';
import cn from '@/utils/class-names';
import { usePathname } from 'next/navigation';
import { Title } from '@/components/ui/text';
import { PiArrowLineRight } from 'react-icons/pi';
import OrSeparation from './or-separation';
import { Button } from '@/components/ui/button';
import { FcGoogle } from 'react-icons/fc';
import { BsFacebook } from 'react-icons/bs';
import Logo from '@/components/logo';
import {
  useAuthTranslation,
  useCommonTranslation,
} from '@/hooks/use-translation';
import LanguageSwitcher from '@/components/language-switcher';
import ThemeButtonSwitcher from '@/components/settings/theme-button-switcher';

function AuthNavLink({
  href,
  children,
}: React.PropsWithChildren<{
  href: string;
}>) {
  const pathname = usePathname();
  function isActive(href: string) {
    if (pathname === href) {
      return true;
    }
    return false;
  }

  return (
    <Link
      href={href}
      className={cn(
        'inline-flex items-center gap-x-1 rounded-3xl p-2 py-1 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200 md:px-4 md:py-2.5 [&>svg]:w-4 [&>svg]:text-gray-500',
        isActive(href) ? 'bg-gray-100 text-gray-900 [&>svg]:text-gray-900' : ' '
      )}
    >
      {children}
    </Link>
  );
}

export default function AuthWrapperFour({
  children,
  title,
  pageType,
  isSocialLoginActive = false,
  isSignIn = false,
  className = '',
  serverLocale,
}: {
  children: React.ReactNode;
  title?: React.ReactNode;
  pageType?:
    | 'signIn'
    | 'signUp'
    | 'forgotPassword'
    | 'resetPassword'
    | 'otp'
    | 'verifyEmail'
    | 'setPassword';
  isSocialLoginActive?: boolean;
  isSignIn?: boolean;
  className?: string;
  serverLocale?: string;
}) {
  const { t } = useAuthTranslation();

  // Dynamic title based on pageType, fallback to prop title
  const getPageTitle = () => {
    if (pageType) {
      // Special case for OTP page which uses 'title' instead of 'subtitle'
      if (pageType === 'otp') {
        return t(`pages.${pageType}.title`);
      }
      return t(`pages.${pageType}.subtitle`);
    }
    return title;
  };

  return (
    <div className="flex min-h-screen w-full flex-col justify-between">
      <AuthHeader serverLocale={serverLocale} />

      <div className="flex w-full flex-col justify-center px-5">
        <div
          className={cn(
            'mx-auto w-full max-w-md py-12 md:max-w-lg lg:max-w-2xl 2xl:pb-8 2xl:pt-2',
            className
          )}
        >
          <div className="flex flex-col items-center">
            <Link href={'/'} className="mb-7 inline-block max-w-[64px] lg:mb-9">
              <Logo iconOnly />
            </Link>
            <Title
              as="h2"
              className="mb-7 text-center text-[28px] font-bold leading-snug md:text-3xl md:!leading-normal lg:mb-10 lg:text-4xl"
            >
              {(() => {
                const pageTitle = getPageTitle();
                if (typeof pageTitle === 'string') {
                  return pageTitle
                    .split('\n')
                    .map((line: string, index: number) => (
                      <span key={index}>
                        {line}
                        {index < pageTitle.split('\n').length - 1 && <br />}
                      </span>
                    ));
                }
                return pageTitle;
              })()}
            </Title>
          </div>
          {isSocialLoginActive && (
            <>
              <div className="flex flex-col gap-4 pb-6 md:flex-row md:gap-6 xl:pb-7">
                <Button className="h-11 w-full">
                  <FcGoogle className="me-2 h-4 w-4 shrink-0" />
                  <span className="truncate">{t('signInWithGoogle')}</span>
                </Button>
                <Button className="h-11 w-full" color="info">
                  <BsFacebook className="me-2 h-4 w-4 shrink-0 md:h-5 md:w-5" />
                  <span className="truncate">{t('signInWithFacebook')}</span>
                </Button>
              </div>
              <OrSeparation
                title={
                  isSignIn ? t('signInAndGetStarted') : t('signUpAndGetStarted')
                }
                isCenter
                className="mb-5 2xl:mb-12"
              />
            </>
          )}

          {children}
        </div>
      </div>

      <AuthFooter serverLocale={serverLocale} />
    </div>
  );
}

function AuthHeader({ serverLocale }: { serverLocale?: string }) {
  const { t } = useAuthTranslation();

  return (
    <header className="flex items-center justify-between p-4 lg:px-16 lg:py-6 2xl:px-24">
      <Link href={'/'}>
        <Logo className="max-w-40" />
      </Link>
      <div className="flex items-center gap-2 md:gap-4">
        <LanguageSwitcher initialLocale={serverLocale} />
        <ThemeButtonSwitcher />
        <div className="flex items-center space-x-2 md:space-x-4">
          <AuthNavLink href={routes.auth.signIn}>
            <PiArrowLineRight className="h-4 w-4" />
            <span>{t('signIn')}</span>
          </AuthNavLink>
          {/* <AuthNavLink href={routes.auth.signUp}>
          <PiUserCirclePlus className="h-4 w-4" />
          <span>Sign Up</span>
        </AuthNavLink> */}
        </div>
      </div>
    </header>
  );
}

function AuthFooter({}: { serverLocale?: string }) {
  const { t } = useCommonTranslation();

  const footerMenu = [
    {
      name: t('help'),
      href: routes.help,
    },
    {
      name: t('privacy'),
      href: routes.privacy,
    },
    {
      name: t('terms'),
      href: routes.terms,
    },
  ];

  return (
    <footer className="flex flex-col-reverse items-center justify-between px-4 py-5 lg:flex-row lg:px-16 lg:py-6 2xl:px-24 2xl:py-10">
      <div className="text-center leading-relaxed text-gray-500 lg:text-start">
        © Copyright {new Date().getFullYear()}. {t('copyrightBy')}{' '}
        <Link
          href="https://www.ba-bildungsaakademie.vercel.app/startseite"
          className="font-medium transition-colors hover:text-primary"
        >
          BA Bildungsakademie GmbH
        </Link>
        , {t('allRightsReserved')}.
      </div>
      <div className="-mx-2.5 flex items-center justify-end pb-3 font-medium text-gray-700 lg:w-1/2 lg:pb-0">
        {footerMenu.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className="px-2.5 py-1.5 transition-colors hover:text-primary"
          >
            {item.name}
          </Link>
        ))}
      </div>
    </footer>
  );
}
