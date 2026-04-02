'use client';

import Link from 'next/link';
import { PiArrowLeft } from 'react-icons/pi';
import { routes } from '@/config/routes';
import Logo from '@/components/logo';
import { useCommonTranslation } from '@/hooks/use-translation';
import LanguageSwitcher from '@/components/language-switcher';
import ThemeButtonSwitcher from '@/components/settings/theme-button-switcher';

function Section({
  id,
  number,
  title,
  children,
}: {
  id?: string;
  number: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mb-10">
      <h2 className="mb-4 text-xl font-semibold text-gray-1000">
        {number}. {title}
      </h2>
      <div className="space-y-3 text-sm leading-relaxed text-gray-700">
        {children}
      </div>
    </section>
  );
}

export default function TermsPage() {
  const { t } = useCommonTranslation();

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-50 flex items-center justify-between border-b border-gray-200 bg-gray-0/80 px-4 py-2.5 backdrop-blur-md lg:px-16 lg:py-3 dark:border-gray-200">
        <Link href={routes.auth.signIn}>
          <Logo className="max-w-40" />
        </Link>
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <ThemeButtonSwitcher />
          <Link
            href={routes.auth.signIn}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700 transition-colors hover:text-primary"
          >
            <PiArrowLeft className="h-4 w-4" />
            {t('termsPage.backToLogin')}
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 lg:px-0 lg:py-16">
        <div className="mb-10">
          <h1 className="mb-3 text-3xl font-bold text-gray-1000 lg:text-4xl">
            {t('termsPage.title')}
          </h1>
          <p className="text-sm text-gray-500">
            {t('termsPage.lastUpdated')}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-gray-0 p-6 lg:p-10 dark:border-gray-200">
          {/* 1. Geltungsbereich */}
          <Section number="1" title={t('termsPage.sections.scope.title')}>
            <p>{t('termsPage.sections.scope.p1')}</p>
            <p>{t('termsPage.sections.scope.p2')}</p>
          </Section>

          {/* 2. Registrierung und Nutzerkonto */}
          <Section number="2" title={t('termsPage.sections.registration.title')}>
            <p>{t('termsPage.sections.registration.p1')}</p>
            <ul className="ml-4 list-disc space-y-2">
              <li>{t('termsPage.sections.registration.item1')}</li>
              <li>{t('termsPage.sections.registration.item2')}</li>
              <li>{t('termsPage.sections.registration.item3')}</li>
              <li>{t('termsPage.sections.registration.item4')}</li>
            </ul>
          </Section>

          {/* 3. Leistungsbeschreibung */}
          <Section number="3" title={t('termsPage.sections.services.title')}>
            <p>{t('termsPage.sections.services.intro')}</p>
            <ul className="ml-4 list-disc space-y-2">
              <li>{t('termsPage.sections.services.booking')}</li>
              <li>{t('termsPage.sections.services.scheduling')}</li>
              <li>{t('termsPage.sections.services.payments')}</li>
              <li>{t('termsPage.sections.services.documents')}</li>
              <li>{t('termsPage.sections.services.adk')}</li>
              <li>{t('termsPage.sections.services.communication')}</li>
              <li>{t('termsPage.sections.services.progress')}</li>
            </ul>
            <p className="mt-2">{t('termsPage.sections.services.availability')}</p>
          </Section>

          {/* 4. Pflichten der Nutzer */}
          <Section number="4" title={t('termsPage.sections.obligations.title')}>
            <p>{t('termsPage.sections.obligations.intro')}</p>
            <ul className="ml-4 list-disc space-y-2">
              <li>{t('termsPage.sections.obligations.item1')}</li>
              <li>{t('termsPage.sections.obligations.item2')}</li>
              <li>{t('termsPage.sections.obligations.item3')}</li>
              <li>{t('termsPage.sections.obligations.item4')}</li>
              <li>{t('termsPage.sections.obligations.item5')}</li>
            </ul>
          </Section>

          {/* 5. Datenschutz */}
          <Section number="5" title={t('termsPage.sections.dataProtection.title')}>
            <p>
              {t('termsPage.sections.dataProtection.description')}{' '}
              <Link
                href={routes.privacy}
                className="font-medium text-primary underline transition-colors hover:text-primary-dark"
              >
                {t('termsPage.sections.dataProtection.link')}
              </Link>
              .
            </p>
          </Section>

          {/* 6. Haftungsbeschränkung */}
          <Section number="6" title={t('termsPage.sections.liability.title')}>
            <p>{t('termsPage.sections.liability.p1')}</p>
            <p>{t('termsPage.sections.liability.p2')}</p>
            <p>{t('termsPage.sections.liability.p3')}</p>
          </Section>

          {/* 7. Geistiges Eigentum */}
          <Section number="7" title={t('termsPage.sections.intellectualProperty.title')}>
            <p>{t('termsPage.sections.intellectualProperty.p1')}</p>
            <p>{t('termsPage.sections.intellectualProperty.p2')}</p>
          </Section>

          {/* 8. Änderungen der Nutzungsbedingungen */}
          <Section number="8" title={t('termsPage.sections.changes.title')}>
            <p>{t('termsPage.sections.changes.p1')}</p>
            <p>{t('termsPage.sections.changes.p2')}</p>
          </Section>

          {/* 9. Kündigung */}
          <Section number="9" title={t('termsPage.sections.termination.title')}>
            <p>{t('termsPage.sections.termination.p1')}</p>
            <p>{t('termsPage.sections.termination.p2')}</p>
            <p>{t('termsPage.sections.termination.p3')}</p>
          </Section>

          {/* 10. Schlussbestimmungen */}
          <Section number="10" title={t('termsPage.sections.finalProvisions.title')}>
            <p>{t('termsPage.sections.finalProvisions.p1')}</p>
            <p>{t('termsPage.sections.finalProvisions.p2')}</p>
            <p>{t('termsPage.sections.finalProvisions.p3')}</p>
          </Section>

          {/* Contact info */}
          <div className="mt-10 rounded-lg border border-gray-200 bg-gray-50 p-6 dark:border-gray-200">
            <h3 className="mb-3 text-base font-semibold text-gray-1000">
              {t('termsPage.contact.title')}
            </h3>
            <p className="text-sm text-gray-700">BA Bildungsakademie GmbH</p>
            <p className="text-sm text-gray-700">Leipziger Platz 15, 10117 Berlin</p>
            <p className="text-sm text-gray-700">
              {t('termsPage.contact.email')}: service@ba-fahrschule.de
            </p>
            <p className="text-sm text-gray-700">
              {t('termsPage.contact.phone')}: +49 361 7101 4601
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 px-4 py-6 text-center text-sm text-gray-500 dark:border-gray-200">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href={routes.help}
            className="transition-colors hover:text-primary"
          >
            {t('help')}
          </Link>
          <span className="text-gray-300">|</span>
          <Link
            href={routes.privacy}
            className="transition-colors hover:text-primary"
          >
            {t('privacy')}
          </Link>
        </div>
        <p className="mt-3">
          &copy; {new Date().getFullYear()} BA Bildungsakademie GmbH.{' '}
          {t('allRightsReserved')}.
        </p>
      </footer>
    </div>
  );
}
