'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import { Button } from 'rizzui';
import { PiBookOpen, PiArrowRight } from 'react-icons/pi';

export default function HelpCenterGuides() {
  const t = useTranslations('helpCenter');

  const pageHeader = {
    title: t('guides.title'),
    breadcrumb: [
      { href: '/', name: 'Dashboard' },
      { href: routes.helpCenter.index, name: t('breadcrumbs.helpCenter') },
      { name: t('breadcrumbs.guides') },
    ],
  };

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />

      <div className="mt-6">
        {/* Coming Soon */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-gray-0 px-6 py-16 text-center">
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
            <PiBookOpen className="h-10 w-10 text-primary" />
          </div>
          <h2 className="mb-3 text-2xl font-bold text-gray-900">
            {t('guides.comingSoon.title')}
          </h2>
          <p className="mb-6 max-w-md text-gray-600">
            {t('guides.comingSoon.description')}
          </p>
          <p className="mb-6 text-sm text-gray-500">
            {t('guides.comingSoon.checkFaqs')}
          </p>
          <Link href={routes.helpCenter.faqs}>
            <Button variant="outline">
              {t('home.faqCard.linkText')}
              <PiArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </>
  );
}
