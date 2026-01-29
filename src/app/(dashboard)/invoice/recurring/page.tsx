'use client';

import { notFound } from 'next/navigation';

// NOTE: Recurring invoices feature temporarily disabled - will be re-enabled later
export default function RecurringInvoicesPage() {
  return notFound();
}

/* FEATURE TEMPORARILY DISABLED - Code preserved below for future re-enabling

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { routes } from '@/config/routes';
import { Button } from '@/components/ui/button';
import PageHeader from '@/app/shared/page-header';
import RecurringTable from '@/app/shared/standalone/recurring/recurring-table';
import { PiPlusBold } from 'react-icons/pi';
import { useAuth } from '@/lib/auth-context';

function RecurringInvoicesPage_DISABLED() {
  const t = useTranslations('standalone-invoice');
  const { user } = useAuth();
  const businessId = user?.entityId;

  const pageHeader = {
    title: t('recurring.title'),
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
        name: t('recurring.title'),
      },
    ],
  };

  if (!businessId) {
    return <div>{t('loading')}</div>;
  }

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <Link
            href={`${routes.invoice.home}/recurring/create`}
            className="w-full @lg:w-auto"
          >
            <Button color="primary" tag="span" className="w-full @lg:w-auto">
              <PiPlusBold className="me-1.5 h-[17px] w-[17px]" />
              {t('recurring.create')}
            </Button>
          </Link>
        </div>
      </PageHeader>

      <RecurringTable businessId={businessId} />
    </>
  );
}

END OF DISABLED CODE */
