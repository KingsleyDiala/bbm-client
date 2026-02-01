'use client';

import React, { useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import {
  PiX,
  PiPencilSimpleBold,
  PiPauseBold,
  PiPlayBold,
  PiFilePlusBold,
} from 'react-icons/pi';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useRouter } from 'next/navigation';
import {
  useRecurringSchedule,
  usePauseRecurringSchedule,
  useResumeRecurringSchedule,
  useGenerateInvoiceFromSchedule,
} from '@/hooks/api/use-recurring-schedules';
import {
  RecurringScheduleStatus,
  getFrequencyWithInterval,
  getStatusLabel,
  STATUS_COLORS,
} from '@/data/api/helper/standalone/recurring-data';
import { Badge } from '@/components/ui/badge';
import { Text, Title } from '@/components/ui/text';
import { routes } from '@/config/routes';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { PiUser, PiBuildings } from 'react-icons/pi';
import cn from '@/utils/class-names';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';

// ============================================================================
// TYPES
// ============================================================================

interface RecurringViewModalContentProps {
  scheduleId: string;
  businessId: string;
  onClose: () => void;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
  }).format(value);
};

const formatDate = (date: string | null | undefined): string => {
  if (!date) return '-';
  const parsedDate = new Date(date);
  if (isNaN(parsedDate.getTime())) return '-';
  return format(parsedDate, 'dd.MM.yyyy', { locale: de });
};

// ============================================================================
// MODAL CONTENT COMPONENT
// ============================================================================

function RecurringViewModalContent({
  scheduleId,
  businessId,
  onClose,
}: RecurringViewModalContentProps) {
  const t = useTranslations('standalone-invoice');
  const { closeModal } = useStackedModal();
  const router = useRouter();

  const { data, isLoading } = useRecurringSchedule(scheduleId, businessId);
  const schedule = data;

  const pauseSchedule = usePauseRecurringSchedule();
  const resumeSchedule = useResumeRecurringSchedule();
  const generateInvoice = useGenerateInvoiceFromSchedule();

  const handlePause = useCallback(async () => {
    await pauseSchedule.mutateAsync({
      scheduleId,
      businessId,
    });
  }, [pauseSchedule, scheduleId, businessId]);

  const handleResume = useCallback(async () => {
    await resumeSchedule.mutateAsync({
      scheduleId,
      businessId,
    });
  }, [resumeSchedule, scheduleId, businessId]);

  const handleGenerate = useCallback(async () => {
    await generateInvoice.mutateAsync({
      scheduleId,
      businessId,
    });
  }, [generateInvoice, scheduleId, businessId]);

  const handleEdit = useCallback(() => {
    closeModal();
    router.push(routes.invoice.recurringEdit(scheduleId));
  }, [closeModal, router, scheduleId]);

  const handleClose = useCallback(() => {
    closeModal();
    onClose();
  }, [closeModal, onClose]);

  if (isLoading || !schedule) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  // Safely get items (backend returns line_items, frontend expects items)
  const items = (schedule as any).items || (schedule as any).line_items || [];

  // Calculate total
  const calculateTotal = () => {
    return items.reduce((sum: number, item: any) => {
      return sum + item.quantity * item.unit_price;
    }, 0);
  };

  return (
    <div className="flex max-h-[95vh] flex-col">
      {/* Header - Fixed */}
      <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-200 px-6 py-4">
        <span className="text-lg font-semibold">{schedule.name}</span>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={handleEdit} size="sm">
            <PiPencilSimpleBold className="mr-2 h-4 w-4" />
            {t('actions.edit')}
          </Button>
          {schedule.status === RecurringScheduleStatus.ACTIVE && (
            <Button
              variant="outline"
              onClick={handlePause}
              size="sm"
              isLoading={pauseSchedule.isPending}
            >
              <PiPauseBold className="mr-2 h-4 w-4" />
              {t('recurring.actions.pause')}
            </Button>
          )}
          {schedule.status === RecurringScheduleStatus.PAUSED && (
            <Button
              variant="outline"
              onClick={handleResume}
              size="sm"
              isLoading={resumeSchedule.isPending}
            >
              <PiPlayBold className="mr-2 h-4 w-4" />
              {t('recurring.actions.resume')}
            </Button>
          )}
          {(schedule.status === RecurringScheduleStatus.ACTIVE ||
            schedule.status === RecurringScheduleStatus.PAUSED) && (
            <Button
              color="primary"
              onClick={handleGenerate}
              size="sm"
              isLoading={generateInvoice.isPending}
            >
              <PiFilePlusBold className="mr-2 h-4 w-4" />
              {t('recurring.actions.generate')}
            </Button>
          )}
          <Button variant="outline" onClick={handleClose} size="sm">
            <PiX className="mr-2 h-4 w-4" />
            {t('actions.close')}
          </Button>
        </div>
      </div>

      {/* Content - Scrollable */}
      <div className="min-h-0 flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-4xl">
          <div className="grid gap-6 @lg:grid-cols-2 @3xl:gap-8">
            {/* Schedule Info Card */}
            <div className="rounded-lg border border-gray-200 p-6">
              <div className="mb-4 flex items-center justify-between">
                <Title as="h3" className="text-lg font-semibold">
                  {t('recurring.scheduleInfo')}
                </Title>
                <Badge variant="flat" color={STATUS_COLORS[schedule.status]}>
                  {getStatusLabel(schedule.status)}
                </Badge>
              </div>
              <div className="space-y-3">
                {schedule.description && (
                  <div>
                    <Text className="text-sm text-gray-500">
                      {t('recurring.description')}
                    </Text>
                    <Text className="font-medium">{schedule.description}</Text>
                  </div>
                )}
                <div>
                  <Text className="text-sm text-gray-500">
                    {t('recurring.frequency')}
                  </Text>
                  <Text className="font-medium">
                    {getFrequencyWithInterval(
                      schedule.frequency,
                      schedule.interval
                    )}
                  </Text>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Text className="text-sm text-gray-500">
                      {t('recurring.startDate')}
                    </Text>
                    <Text className="font-medium">
                      {formatDate(schedule.start_date)}
                    </Text>
                  </div>
                  {schedule.end_date && (
                    <div>
                      <Text className="text-sm text-gray-500">
                        {t('recurring.endDate')}
                      </Text>
                      <Text className="font-medium">
                        {formatDate(schedule.end_date)}
                      </Text>
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Text className="text-sm text-gray-500">
                      {t('recurring.runCount')}
                    </Text>
                    <Text className="font-medium">
                      {schedule.run_count}
                      {schedule.max_runs ? ` / ${schedule.max_runs}` : ''}
                    </Text>
                  </div>
                  {schedule.next_run_date && (
                    <div>
                      <Text className="text-sm text-gray-500">
                        {t('recurring.nextRun')}
                      </Text>
                      <Text className="font-medium">
                        {formatDate(schedule.next_run_date)}
                      </Text>
                    </div>
                  )}
                </div>
                <div>
                  <Text className="text-sm text-gray-500">
                    {t('recurring.daysBeforeDue')}
                  </Text>
                  <Text className="font-medium">
                    {schedule.days_before_due} {t('recurring.days')}
                  </Text>
                </div>
                <div>
                  <Text className="text-sm text-gray-500">
                    {t('recurring.autoSend')}
                  </Text>
                  <Text className="font-medium">
                    {schedule.auto_send ? t('yes') : t('no')}
                  </Text>
                </div>
              </div>
            </div>

            {/* Customer Info Card */}
            <div className="rounded-lg border border-gray-200 p-6">
              <Title as="h3" className="mb-4 text-lg font-semibold">
                {t('form.customer')}
              </Title>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-full',
                      schedule.customer.company_name
                        ? 'bg-blue-100'
                        : 'bg-green-100'
                    )}
                  >
                    {schedule.customer.company_name ? (
                      <PiBuildings className="h-5 w-5 text-blue-600" />
                    ) : (
                      <PiUser className="h-5 w-5 text-green-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <Text className="font-medium">
                      {schedule.customer.display_name}
                    </Text>
                    {schedule.customer.company_name && (
                      <Text className="text-sm text-gray-500">
                        {schedule.customer.company_name}
                      </Text>
                    )}
                  </div>
                </div>
                {schedule.customer.email && (
                  <div>
                    <Text className="text-sm text-gray-500">Email</Text>
                    <Text className="font-medium">
                      {schedule.customer.email}
                    </Text>
                  </div>
                )}
                {(schedule.customer as any).phone && (
                  <div>
                    <Text className="text-sm text-gray-500">
                      {t('form.phone')}
                    </Text>
                    <Text className="font-medium">
                      {(schedule.customer as any).phone}
                    </Text>
                  </div>
                )}
                {(schedule.customer as any).address && (
                  <div>
                    <Text className="text-sm text-gray-500">
                      {t('form.address')}
                    </Text>
                    <Text className="font-medium">
                      {(schedule.customer as any).address}
                    </Text>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-3">
                  {(schedule.customer as any).postcode && (
                    <div>
                      <Text className="text-sm text-gray-500">
                        {t('form.postalCode')}
                      </Text>
                      <Text className="font-medium">
                        {(schedule.customer as any).postcode}
                      </Text>
                    </div>
                  )}
                  {(schedule.customer as any).city && (
                    <div>
                      <Text className="text-sm text-gray-500">
                        {t('form.city')}
                      </Text>
                      <Text className="font-medium">
                        {(schedule.customer as any).city}
                      </Text>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Line Items Card */}
            <div className="rounded-lg border border-gray-200 p-6 @lg:col-span-2">
              <Title as="h3" className="mb-4 text-lg font-semibold">
                {t('form.itemDetails')}
              </Title>
              <div className="space-y-4">
                {items.map((item: any) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between border-b border-gray-100 pb-4 last:border-0 last:pb-0"
                  >
                    <div className="flex-1">
                      <Text className="font-medium">{item.description}</Text>
                      {item.product && (
                        <Text className="text-sm text-gray-500">
                          {item.product.name}
                        </Text>
                      )}
                      <Text className="text-sm text-gray-500">
                        {t('form.quantity')}: {item.quantity} ×{' '}
                        {formatCurrency(item.unit_price)}
                      </Text>
                    </div>
                    <Text className="font-medium">
                      {formatCurrency(item.quantity * item.unit_price)}
                    </Text>
                  </div>
                ))}
                <div className="flex items-center justify-between border-t border-gray-200 pt-4">
                  <Text className="font-semibold">{t('total')}:</Text>
                  <Text className="text-lg font-bold">
                    {formatCurrency(calculateTotal())}
                  </Text>
                </div>
              </div>
            </div>

            {/* Notes Card */}
            {(schedule.notes ||
              schedule.internal_notes ||
              schedule.payment_terms) && (
              <div className="rounded-lg border border-gray-200 p-6 @lg:col-span-2">
                <Title as="h3" className="mb-4 text-lg font-semibold">
                  {t('form.notes')}
                </Title>
                <div className="space-y-4">
                  {schedule.notes && (
                    <div>
                      <Text className="mb-1 text-sm font-medium text-gray-500">
                        {t('form.customerNotes')}
                      </Text>
                      <Text className="whitespace-pre-wrap">
                        {schedule.notes}
                      </Text>
                    </div>
                  )}
                  {schedule.internal_notes && (
                    <div>
                      <Text className="mb-1 text-sm font-medium text-gray-500">
                        {t('form.internalNotes')}
                      </Text>
                      <Text className="whitespace-pre-wrap">
                        {schedule.internal_notes}
                      </Text>
                    </div>
                  )}
                  {schedule.payment_terms && (
                    <div>
                      <Text className="mb-1 text-sm font-medium text-gray-500">
                        {t('form.paymentTerms')}
                      </Text>
                      <Text className="whitespace-pre-wrap">
                        {schedule.payment_terms}
                      </Text>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// HOOK TO OPEN RECURRING VIEW MODAL
// ============================================================================

export const useRecurringViewModal = () => {
  const { openModal, closeModal } = useStackedModal();

  const openRecurringView = useCallback(
    (scheduleId: string, businessId: string, onClose?: () => void) => {
      openModal(
        <RecurringViewModalContent
          scheduleId={scheduleId}
          businessId={businessId}
          onClose={onClose || (() => {})}
        />,
        {
          size: '4xl',
          scrollBehavior: 'inside',
          noPadding: true,
          className: 'min-h-[85vh] max-h-[95vh]',
        }
      );
    },
    [openModal]
  );

  return { openRecurringView, closeRecurringView: closeModal };
};

export default RecurringViewModalContent;
