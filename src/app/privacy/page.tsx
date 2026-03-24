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
  title,
  children,
}: {
  id?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mb-10">
      <h2 className="mb-4 text-xl font-semibold text-gray-1000">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-gray-700">
        {children}
      </div>
    </section>
  );
}

function SubSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-4">
      <h3 className="mb-2 text-base font-medium text-gray-900">{title}</h3>
      <div className="space-y-2 text-sm leading-relaxed text-gray-700">
        {children}
      </div>
    </div>
  );
}

export default function PrivacyPage() {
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
            {t('privacyPage.backToLogin')}
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 lg:px-0 lg:py-16">
        <div className="mb-10">
          <h1 className="mb-3 text-3xl font-bold text-gray-1000 lg:text-4xl">
            {t('privacyPage.title')}
          </h1>
          <p className="text-sm text-gray-500">
            {t('privacyPage.lastUpdated')}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-gray-0 p-6 lg:p-10 dark:border-gray-200">
          {/* 1. Verantwortlicher */}
          <Section title={t('privacyPage.sections.responsible.title')}>
            <p>{t('privacyPage.sections.responsible.intro')}</p>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-200">
              <p className="font-medium">BA Bildungsakademie GmbH</p>
              <p>{t('privacyPage.sections.responsible.managingDirector')}: Benjamin Ehis Anthony</p>
              <p>Leipziger Platz 15, 10117 Berlin</p>
              <p>{t('privacyPage.sections.responsible.phone')}: +49 361 7101 4601</p>
              <p>{t('privacyPage.sections.responsible.email')}: service@ba-fahrschule.de</p>
              <p>{t('privacyPage.sections.responsible.register')}: HRB 281875 B, Amtsgericht Charlottenburg (Berlin)</p>
              <p>{t('privacyPage.sections.responsible.vatId')}: DE815748199</p>
            </div>
          </Section>

          {/* 2. Arten der verarbeiteten Daten */}
          <Section title={t('privacyPage.sections.dataTypes.title')}>
            <p>{t('privacyPage.sections.dataTypes.intro')}</p>
            <SubSection title={t('privacyPage.sections.dataTypes.personalData.title')}>
              <p>{t('privacyPage.sections.dataTypes.personalData.description')}</p>
            </SubSection>
            <SubSection title={t('privacyPage.sections.dataTypes.usageData.title')}>
              <p>{t('privacyPage.sections.dataTypes.usageData.description')}</p>
            </SubSection>
            <SubSection title={t('privacyPage.sections.dataTypes.paymentData.title')}>
              <p>{t('privacyPage.sections.dataTypes.paymentData.description')}</p>
            </SubSection>
            <SubSection title={t('privacyPage.sections.dataTypes.trainingData.title')}>
              <p>{t('privacyPage.sections.dataTypes.trainingData.description')}</p>
            </SubSection>
          </Section>

          {/* 3. Rechtsgrundlagen */}
          <Section title={t('privacyPage.sections.legalBasis.title')}>
            <p>{t('privacyPage.sections.legalBasis.intro')}</p>
            <ul className="ml-4 list-disc space-y-2">
              <li>{t('privacyPage.sections.legalBasis.consent')}</li>
              <li>{t('privacyPage.sections.legalBasis.contract')}</li>
              <li>{t('privacyPage.sections.legalBasis.legalObligation')}</li>
              <li>{t('privacyPage.sections.legalBasis.legitimateInterest')}</li>
            </ul>
          </Section>

          {/* 4. Datensicherheit */}
          <Section title={t('privacyPage.sections.dataSecurity.title')}>
            <p>{t('privacyPage.sections.dataSecurity.intro')}</p>
            <ul className="ml-4 list-disc space-y-2">
              <li>{t('privacyPage.sections.dataSecurity.https')}</li>
              <li>{t('privacyPage.sections.dataSecurity.encryption')}</li>
              <li>{t('privacyPage.sections.dataSecurity.accessControl')}</li>
              <li>{t('privacyPage.sections.dataSecurity.backups')}</li>
            </ul>
          </Section>

          {/* 5. Cookies */}
          <Section title={t('privacyPage.sections.cookies.title')}>
            <p>{t('privacyPage.sections.cookies.intro')}</p>
            <ul className="ml-4 list-disc space-y-2">
              <li>{t('privacyPage.sections.cookies.session')}</li>
              <li>{t('privacyPage.sections.cookies.auth')}</li>
              <li>{t('privacyPage.sections.cookies.language')}</li>
            </ul>
            <p className="mt-2 font-medium">{t('privacyPage.sections.cookies.noTracking')}</p>
          </Section>

          {/* 6. Third-party services */}
          <Section title={t('privacyPage.sections.thirdParty.title')}>
            <p>{t('privacyPage.sections.thirdParty.intro')}</p>

            <SubSection title="Stripe">
              <p>{t('privacyPage.sections.thirdParty.stripe')}</p>
            </SubSection>

            <SubSection title="Resend">
              <p>{t('privacyPage.sections.thirdParty.resend')}</p>
            </SubSection>

            <SubSection title="Amazon Web Services (AWS S3)">
              <p>{t('privacyPage.sections.thirdParty.aws')}</p>
            </SubSection>

            <SubSection title="Vercel">
              <p>{t('privacyPage.sections.thirdParty.vercel')}</p>
            </SubSection>
          </Section>

          {/* 7. Data sharing with authorities */}
          <Section title={t('privacyPage.sections.authorities.title')}>
            <p>{t('privacyPage.sections.authorities.intro')}</p>
            <ul className="ml-4 list-disc space-y-2">
              <li>{t('privacyPage.sections.authorities.tuv')}</li>
              <li>{t('privacyPage.sections.authorities.strassenverkehrsamt')}</li>
            </ul>
          </Section>

          {/* 8. Betroffenenrechte */}
          <Section title={t('privacyPage.sections.rights.title')}>
            <p>{t('privacyPage.sections.rights.intro')}</p>
            <ul className="ml-4 list-disc space-y-2">
              <li>{t('privacyPage.sections.rights.access')}</li>
              <li>{t('privacyPage.sections.rights.rectification')}</li>
              <li>{t('privacyPage.sections.rights.deletion')}</li>
              <li>{t('privacyPage.sections.rights.restriction')}</li>
              <li>{t('privacyPage.sections.rights.portability')}</li>
              <li>{t('privacyPage.sections.rights.objection')}</li>
              <li>{t('privacyPage.sections.rights.withdrawConsent')}</li>
              <li>{t('privacyPage.sections.rights.complaint')}</li>
            </ul>
          </Section>

          {/* 9. Datenschutzbeauftragter */}
          <Section title={t('privacyPage.sections.dpo.title')}>
            <p>{t('privacyPage.sections.dpo.description')}</p>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-200">
              <p>{t('privacyPage.sections.dpo.contact')}: service@ba-fahrschule.de</p>
            </div>
          </Section>

          {/* 10. Aufbewahrungsfristen */}
          <Section title={t('privacyPage.sections.retention.title')}>
            <p>{t('privacyPage.sections.retention.intro')}</p>
            <ul className="ml-4 list-disc space-y-2">
              <li>{t('privacyPage.sections.retention.contractData')}</li>
              <li>{t('privacyPage.sections.retention.invoices')}</li>
              <li>{t('privacyPage.sections.retention.trainingRecords')}</li>
              <li>{t('privacyPage.sections.retention.accountData')}</li>
              <li>{t('privacyPage.sections.retention.logs')}</li>
            </ul>
          </Section>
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
            href={routes.terms}
            className="transition-colors hover:text-primary"
          >
            {t('terms')}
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
