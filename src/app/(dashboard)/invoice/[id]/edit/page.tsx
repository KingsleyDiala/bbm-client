'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { routes } from '@/config/routes';
import { useAuth } from '@/lib/auth-context';
import { useStandaloneInvoice } from '@/hooks/api/use-standalone-invoices';
import PageHeader from '@/app/shared/page-header';
import CreateInvoice from '@/app/shared/invoice/create-invoice';
import ImportButton from '@/app/shared/import-button';
import { Loader, Text } from 'rizzui';

export default function InvoiceEditPage({ params }: { params: { id: string } }) {
  const t = useTranslations('standalone-invoice');
  const { user } = useAuth();
  const businessId = user?.entityId;

  const { data: invoice, isLoading, error } = useStandaloneInvoice(
    params.id,
    businessId || ''
  );

  const pageHeader = {
    title: t('editInvoice'),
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
        name: t('breadcrumb.edit'),
      },
    ],
  };

  // Transform API response to form format
  const invoiceData = useMemo(() => {
    if (!invoice) return undefined;

    return {
      customerId: invoice.customer_id || '',
      fromName: invoice.business?.name || '',
      fromAddress: '', // Business address not stored on invoice
      fromPhone: '', // Business phone not stored on invoice
      invoiceNumber: invoice.invoice_number || '',
      createDate: invoice.issue_date ? new Date(invoice.issue_date) : new Date(),
      dueDate: invoice.due_date ? new Date(invoice.due_date) : new Date(),
      status: invoice.status || 'DRAFT',
      notes: invoice.notes || '',
      internalNotes: invoice.internal_notes || '',
      paymentTerms: invoice.payment_terms || '',
      shipping: 0, // Shipping not stored separately, included in line items
      discount: invoice.discount_amount || 0,
      taxes: 19, // Tax rate determined per line item
      items: (invoice.line_items || []).map((item) => ({
        productId: item.product_id || '',
        item: item.description || '',
        description: item.description || '',
        quantity: item.quantity || 1,
        price: item.unit_price || 0,
        taxRate: item.tax_rate || 19,
        discountPercent: item.discount_percent || 0,
      })),
    };
  }, [invoice]);

  if (!businessId || isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-2">
        <Text className="text-red-500">{t('errors.loadFailed')}</Text>
      </div>
    );
  }

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <ImportButton title={t('uploadFile')} className="mt-4 @lg:mt-0" />
      </PageHeader>

      <CreateInvoice id={params.id} record={invoiceData} businessId={businessId} />
    </>
  );
}
