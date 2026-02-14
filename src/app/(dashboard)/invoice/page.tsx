'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { routes } from '@/config/routes';
import { Button } from '@/components/ui/button';
import PageHeader from '@/app/shared/page-header';
import InvoiceTable from '@/app/shared/invoice/invoice-list/table';
import { PiPlusBold } from 'react-icons/pi';
import ExportButton from '@/app/shared/export-button';
import { useAuth } from '@/lib/auth-context';
import { useStandaloneInvoices } from '@/hooks/api/use-standalone-invoices';
import { Loader } from 'rizzui';

export default function InvoiceListPage() {
  const t = useTranslations('standalone-invoice');
  const { user } = useAuth();
  const businessId = user?.entityId || '';

  const { data, isLoading, isError } = useStandaloneInvoices({
    business_id: businessId,
  });

  const invoices = data?.invoices || [];

  const pageHeader = {
    title: t('invoiceList'),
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
        name: t('breadcrumb.list'),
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
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton
            data={invoices}
            fileName="invoice_data"
            header={`ID,${t('form.name')},${t('table.email')},${t(
              'dueDate'
            )},${t('amount')},${t('status')}`}
          />
          <Link href={routes.invoice.create} className="w-full @lg:w-auto">
            <Button color="primary" tag="span" className="w-full @lg:w-auto">
              <PiPlusBold className="me-1.5 h-[17px] w-[17px]" />
              {t('addInvoice')}
            </Button>
          </Link>
        </div>
      </PageHeader>

      <InvoiceTable
        data={invoices}
        businessId={businessId}
        isLoading={isLoading}
        isError={isError}
      />
    </>
  );
}
