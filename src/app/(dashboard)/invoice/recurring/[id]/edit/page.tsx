'use client';

import { notFound } from 'next/navigation';

// NOTE: Recurring invoices feature temporarily disabled - will be re-enabled later
export default function EditRecurringSchedulePage() {
  return notFound();
}

/* FEATURE TEMPORARILY DISABLED - Code preserved below for future re-enabling

import { useState, useCallback, useEffect, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter, useParams } from 'next/navigation';
import { PiEye, PiEyeSlash } from 'react-icons/pi';
import { routes } from '@/config/routes';
import { Button } from '@/components/ui/button';
import PageHeader from '@/app/shared/page-header';
import CreateRecurring, {
  RECURRING_FORM_ID,
} from '@/app/shared/standalone/recurring/create-recurring';
import { useAuth } from '@/lib/auth-context';
import { useRecurringSchedule } from '@/hooks/api/use-recurring-schedules';
import { RecurringScheduleFormInput } from '@/utils/validators/create-recurring.schema';
import Spinner from '@/components/ui/spinner';
import cn from '@/utils/class-names';
import { Loader, Text } from 'rizzui';

function EditRecurringSchedulePage_DISABLED() {
  const t = useTranslations('standalone-invoice');
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const businessId = user?.entityId;
  const scheduleId = params?.id as string;

  const [showPreview, setShowPreview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  const [isDataReady, setIsDataReady] = useState(false);

  // Fetch the schedule data
  const {
    data: schedule,
    isLoading,
    error,
  } = useRecurringSchedule(scheduleId, businessId || '');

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
    title: t('recurring.edit'),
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
        name: t('recurring.edit'),
      },
    ],
  };

  // Handle error - redirect to list page
  useEffect(() => {
    if (error) {
      router.push(routes.invoice.recurring);
    }
  }, [error, router]);

  // Transform schedule data to form input format using useMemo
  const scheduleData = useMemo(() => {
    if (!schedule) return undefined;

    return {
      customerId: schedule.customer_id || '',
      name: schedule.name || '',
      description: schedule.description || '',
      frequency: schedule.frequency,
      interval: schedule.interval || 1,
      startDate: schedule.start_date ? new Date(schedule.start_date) : new Date(),
      endDate: schedule.end_date ? new Date(schedule.end_date) : null,
      maxRuns: schedule.max_runs || undefined,
      invoicePrefix: schedule.invoice_prefix || '',
      paymentTerms: schedule.payment_terms || '',
      notes: schedule.notes || '',
      internalNotes: schedule.internal_notes || '',
      autoSend: schedule.auto_send || false,
      daysBeforeDue: schedule.days_before_due || 14,
      items: ((schedule as any).line_items || []).map((item: any) => ({
        productId: item.product_id || '',
        item: item.description || '',
        description: item.description || '',
        quantity: item.quantity || 1,
        price: Number(item.unit_price || 0),
        taxRate: Number(item.tax_rate || 0),
        discountPercent: Number(item.discount_percent || 0),
      })),
      // Sender fields - will be populated by form defaults
      fromName: '',
      fromAddress: '',
      fromPhone: '',
      // Bank account fields
      bankAccountId: '',
    };
  }, [schedule]);

  // Show loading state
  if (!businessId || isLoading || !schedule) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-2">
        <Text className="text-red-500">{t('recurring.errors.loadFailed')}</Text>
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
            color="primary"
            type="submit"
            form={RECURRING_FORM_ID}
            isLoading={isSubmitting}
            disabled={!isFormValid || !isDataReady}
          >
            {t('recurring.updateSchedule')}
          </Button>
        </div>
      </PageHeader>

      <CreateRecurring
        key={scheduleId}
        id={scheduleId}
        record={scheduleData}
        scheduleCustomer={schedule?.customer}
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

END OF DISABLED CODE */
