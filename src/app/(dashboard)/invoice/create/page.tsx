'use client';

import { useTranslations } from 'next-intl';
import { routes } from '@/config/routes';
import { useAuth } from '@/lib/auth-context';
import PageHeader from '@/app/shared/page-header';
import ImportButton from '@/app/shared/import-button';
import CreateInvoice from '@/app/shared/invoice/create-invoice';
import { Loader } from 'rizzui';

export default function InvoiceCreatePage() {
  const t = useTranslations('standalone-invoice');
  const { user } = useAuth();
  const businessId = user?.entityId;

  const pageHeader = {
    title: t('createInvoice'),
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
        name: t('breadcrumb.create'),
      },
    ],
  };

  if (!businessId) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <ImportButton title={t('uploadFile')} className="mt-4 @lg:mt-0" />
      </PageHeader>

      <CreateInvoice businessId={businessId} />
    </>
  );
}
