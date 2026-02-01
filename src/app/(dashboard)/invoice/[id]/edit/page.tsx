'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { PiEye, PiEyeSlash, PiFloppyDisk } from 'react-icons/pi';
import { routes } from '@/config/routes';
import { useAuth } from '@/lib/auth-context';
import { useStandaloneInvoice } from '@/hooks/api/use-standalone-invoices';
import PageHeader from '@/app/shared/page-header';
import CreateInvoice, {
  INVOICE_FORM_ID,
} from '@/app/shared/invoice/create-invoice';
import { Button } from '@/components/ui/button';
import { Loader, Text } from 'rizzui';
import cn from '@/utils/class-names';

export default function InvoiceEditPage({
  params,
}: {
  params: { id: string };
}) {
  const t = useTranslations('standalone-invoice');
  const router = useRouter();
  const { user } = useAuth();
  const businessId = user?.entityId;

  const [showPreview, setShowPreview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  const [isDataReady, setIsDataReady] = useState(false);

  const {
    data: invoice,
    isLoading,
    error,
  } = useStandaloneInvoice(params.id, businessId || '');

  // Redirect PAID/VOID invoices to detail page - they cannot be edited
  useEffect(() => {
    if (invoice && (invoice.status === 'PAID' || invoice.status === 'VOID')) {
      router.replace(`${routes.invoice.home}/${params.id}`);
    }
  }, [invoice, router, params.id]);

  const handleTogglePreview = useCallback(() => {
    setShowPreview((prev) => !prev);
  }, []);

  const handleLoadingChange = useCallback((loading: boolean) => {
    setIsSubmitting(loading);
  }, []);

  const handleValidityChange = useCallback((isValid: boolean) => {
    setIsFormValid(isValid);
  }, []);

  const handleDataReadyChange = useCallback((isReady: boolean) => {
    setIsDataReady(isReady);
  }, []);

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
      invoiceNumber: String(invoice.invoice_number || ''),
      createDate: invoice.issue_date
        ? new Date(invoice.issue_date)
        : new Date(),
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
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <Button
            variant={'solid'}
            onClick={handleTogglePreview}
            disabled={!isDataReady}
            className={cn('transition-all duration-200')}
          >
            {showPreview ? (
              <>
                <PiEyeSlash className="me-2 h-4 w-4" />
                {t('preview.hide')}
              </>
            ) : (
              <>
                <PiEye className="me-2 h-4 w-4" />
                {t('preview.show')}
              </>
            )}
          </Button>
          <Button
            type="submit"
            form={INVOICE_FORM_ID}
            color="primary"
            isLoading={isSubmitting}
            disabled={!isFormValid || !isDataReady}
          >
            <PiFloppyDisk className="me-2 h-4 w-4" />
            {t('form.updateInvoice')}
          </Button>
        </div>
      </PageHeader>

      <CreateInvoice
        id={params.id}
        record={invoiceData}
        invoiceCustomer={invoice?.customer}
        businessId={businessId}
        showPreview={showPreview}
        onTogglePreview={handleTogglePreview}
        onLoadingChange={handleLoadingChange}
        onValidityChange={handleValidityChange}
        onDataReadyChange={handleDataReadyChange}
        reviewMode={false}
      />
    </>
  );
}
