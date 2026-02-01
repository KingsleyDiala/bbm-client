'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import { Text, Title } from '@/components/ui/text';
import {
  PiPaintBrushBold,
  PiCreditCardBold,
  PiArrowRightBold,
  PiUsersBold,
  PiNotePencilBold,
  PiBankBold,
  PiHashBold,
} from 'react-icons/pi';
import cn from '@/utils/class-names';

export default function InvoiceSettingsPage() {
  const t = useTranslations('standalone-invoice');

  const pageHeader = {
    title: t('settings.title'),
    breadcrumb: [
      {
        href: routes.eCommerce.dashboard,
        name: t('breadcrumb.home'),
      },
      {
        href: routes.invoice.home,
        name: t('title'),
      },
      {
        name: t('settings.title'),
      },
    ],
  };

  const settingsSections = [
    {
      href: `${routes.invoice.home}/settings/numbering`,
      icon: PiHashBold,
      title: t('numbering.title'),
      description: t('numbering.subtitle'),
    },
    {
      href: `${routes.invoice.home}/settings/branding`,
      icon: PiPaintBrushBold,
      title: t('branding.title'),
      description: t('branding.subtitle'),
    },
    {
      href: `${routes.invoice.home}/settings/payments`,
      icon: PiCreditCardBold,
      title: t('payments.title'),
      description: t('payments.subtitle'),
    },
    {
      href: `${routes.invoice.home}/settings/sender-presets`,
      icon: PiUsersBold,
      title: t('senderPresets.title'),
      description: t('senderPresets.subtitle'),
    },
    {
      href: `${routes.invoice.home}/settings/defaults`,
      icon: PiNotePencilBold,
      title: t('defaults.title'),
      description: t('defaults.subtitle'),
    },
    {
      href: `${routes.invoice.home}/settings/bank-accounts`,
      icon: PiBankBold,
      title: t('bankAccounts.title'),
      description: t('bankAccounts.subtitle'),
    },
  ];

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {settingsSections.map((section) => (
          <Link
            key={section.href}
            href={section.href}
            className={cn(
              'group flex items-center gap-4 rounded-lg border border-gray-200 bg-gray-0 p-6',
              'transition-all duration-200 hover:border-primary hover:shadow-md'
            )}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <section.icon className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <Title as="h3" className="text-lg font-semibold text-gray-900">
                {section.title}
              </Title>
              <Text className="text-sm text-gray-500">
                {section.description}
              </Text>
            </div>
            <PiArrowRightBold className="h-5 w-5 text-gray-400 transition-transform group-hover:translate-x-1 group-hover:text-primary" />
          </Link>
        ))}
      </div>
    </>
  );
}
