'use client';

import { notFound } from 'next/navigation';

// NOTE: Recurring invoices feature temporarily disabled - will be re-enabled later
export default function CreateRecurringSchedulePage() {
  return notFound();
}

/* FEATURE TEMPORARILY DISABLED - Code preserved below for future re-enabling

import { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { PiEye, PiEyeSlash } from 'react-icons/pi';
import { routes } from '@/config/routes';
import { Button } from '@/components/ui/button';
import PageHeader from '@/app/shared/page-header';
import CreateRecurring, {
  RECURRING_FORM_ID,
} from '@/app/shared/standalone/recurring/create-recurring';
import { useAuth } from '@/lib/auth-context';
import cn from '@/utils/class-names';

function CreateRecurringSchedulePage_DISABLED() {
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

  const pageHeader = {
    title: t('recurring.create'),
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
        href: routes.invoice.recurring,
        name: t('recurring.title'),
      },
      {
        name: t('recurring.create'),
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
            color="primary"
            type="submit"
            form={RECURRING_FORM_ID}
            isLoading={isSubmitting}
            disabled={!isFormValid || !isDataReady}
          >
            {t('recurring.createSchedule')}
          </Button>
        </div>
      </PageHeader>

      <CreateRecurring
        businessId={businessId}
        showPreview={showPreview}
        onTogglePreview={handleTogglePreview}
        onLoadingChange={setIsSubmitting}
        onValidityChange={setIsFormValid}
        onDataReadyChange={setIsDataReady}
      />
    </>
  );
}

END OF DISABLED CODE */
