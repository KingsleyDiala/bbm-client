'use client';

import { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { PiEye, PiEyeSlash, PiClipboardText } from 'react-icons/pi';
import { routes } from '@/config/routes';
import { useAuth } from '@/lib/auth-context';
import PageHeader from '@/app/shared/page-header';
import { Button } from '@/components/ui/button';
import CreateInvoice, {
  INVOICE_FORM_ID,
} from '@/app/shared/invoice/create-invoice';
import { Loader } from 'rizzui';
import cn from '@/utils/class-names';

export default function InvoiceCreatePage() {
  const t = useTranslations('standalone-invoice');
  const { user } = useAuth();
  const businessId = user?.entityId;
  const [showPreview, setShowPreview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  const [isDataReady, setIsDataReady] = useState(false);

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
            <PiClipboardText className="me-2 h-4 w-4" />
            {t('review.reviewInvoice')}
          </Button>
        </div>
      </PageHeader>

      <CreateInvoice
        businessId={businessId}
        showPreview={showPreview}
        onTogglePreview={handleTogglePreview}
        onLoadingChange={handleLoadingChange}
        onValidityChange={handleValidityChange}
        onDataReadyChange={handleDataReadyChange}
      />
    </>
  );
}
