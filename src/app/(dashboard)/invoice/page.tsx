'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { routes } from '@/config/routes';
import { Button } from '@/components/ui/button';
import PageHeader from '@/app/shared/page-header';
import InvoiceTable from '@/app/shared/invoice/invoice-list/table';
import { PiPlusBold } from 'react-icons/pi';
import ExportButton from '@/app/shared/export-button';
import { useStandaloneInvoices } from '@/hooks/api/use-standalone-invoices';

export default function InvoiceListPage() {
  const t = useTranslations('standalone-invoice');
  const { data, isLoading, isError } = useStandaloneInvoices({});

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

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton
            disabled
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
        isLoading={isLoading}
        isError={isError}
      />
    </>
  );
}
