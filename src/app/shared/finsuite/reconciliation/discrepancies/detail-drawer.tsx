'use client';

import { useState, useCallback } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Title } from '@/components/ui/text';
import { ActionIcon } from '@/components/ui/action-icon';
import { Drawer } from '@/components/ui/drawer';
import { format } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import { useTranslations, useLocale } from 'next-intl';
import {
  PiXBold,
  PiWarningCircleDuotone,
  PiNotePencilDuotone,
  PiUserDuotone,
  PiBuildingsDuotone,
  PiReceiptDuotone,
  PiCalendarDuotone,
  PiCopySimple,
  PiCheck,
} from 'react-icons/pi';
import {
  FinancialDiscrepancy,
  DiscrepancyEntityType,
  DiscrepancyStatus,
} from '@/types/reconciliation';
import cn from '@/utils/class-names';

// ============================================================================
// TYPES
// ============================================================================

interface DetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  discrepancy: FinancialDiscrepancy | null;
  onResolve: (discrepancy: FinancialDiscrepancy) => void;
}

// ============================================================================
// BADGE HELPERS
// ============================================================================

function StatusBadge({
  status,
  t,
}: {
  status: DiscrepancyStatus;
  t: (key: string) => string;
}) {
  const colorMap: Record<
    DiscrepancyStatus,
    'warning' | 'info' | 'success' | 'secondary' | 'danger'
  > = {
    [DiscrepancyStatus.PENDING]: 'warning',
    [DiscrepancyStatus.UNDER_REVIEW]: 'info',
    [DiscrepancyStatus.RESOLVED]: 'success',
    [DiscrepancyStatus.ACKNOWLEDGED]: 'secondary',
    [DiscrepancyStatus.FALSE_POSITIVE]: 'danger',
  };

  return (
    <Badge color={colorMap[status]} variant="flat" size="sm">
      {t(`status.${status}`)}
    </Badge>
  );
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getEntityIcon(type: DiscrepancyEntityType) {
  const iconMap: Record<DiscrepancyEntityType, JSX.Element> = {
    [DiscrepancyEntityType.STUDENT]: <PiUserDuotone className="h-5 w-5" />,
    [DiscrepancyEntityType.BENEFACTOR]: (
      <PiBuildingsDuotone className="h-5 w-5" />
    ),
    [DiscrepancyEntityType.INVOICE]: <PiReceiptDuotone className="h-5 w-5" />,
    [DiscrepancyEntityType.APPOINTMENT]: (
      <PiCalendarDuotone className="h-5 w-5" />
    ),
  };
  return iconMap[type];
}

// ============================================================================
// COMPONENT
// ============================================================================

export default function DiscrepancyDetailDrawer({
  isOpen,
  onClose,
  discrepancy,
  onResolve,
}: DetailDrawerProps) {
  const t = useTranslations('reconciliation');
  const locale = useLocale();
  const dateLocale = locale === 'de' ? de : enUS;

  const [copied, setCopied] = useState(false);

  const handleCopyId = useCallback(async () => {
    if (!discrepancy) return;
    try {
      await navigator.clipboard.writeText(discrepancy.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable (e.g., non-HTTPS or denied permissions)
      console.warn('Clipboard API not available');
    }
  }, [discrepancy]);

  const canResolve =
    discrepancy?.status === DiscrepancyStatus.PENDING ||
    discrepancy?.status === DiscrepancyStatus.UNDER_REVIEW;

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      overlayClassName="dark:bg-opacity-40 dark:backdrop-blur-md"
      containerClassName="dark:bg-gray-100"
      className="z-[9999]"
    >
      {discrepancy && (
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 text-orange-500">
                <PiWarningCircleDuotone className="h-5 w-5" />
              </div>
              <div>
                <Title as="h5" className="font-semibold">
                  {t('detail.title')}
                </Title>
                <button
                  onClick={handleCopyId}
                  className="flex items-center gap-1.5 text-sm text-gray-500 transition-colors hover:text-gray-700"
                  title={discrepancy.id}
                >
                  <span>ID: {discrepancy.id.substring(0, 8)}...</span>
                  <span
                    className={cn(
                      'inline-flex transition-all duration-200',
                      copied
                        ? 'scale-110 text-green-500'
                        : 'scale-100 text-gray-400'
                    )}
                  >
                    {copied ? (
                      <PiCheck className="h-3.5 w-3.5" />
                    ) : (
                      <PiCopySimple className="h-3.5 w-3.5" />
                    )}
                  </span>
                </button>
              </div>
            </div>
            <ActionIcon variant="text" onClick={onClose}>
              <PiXBold className="h-5 w-5" />
            </ActionIcon>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-6 py-5">
            <div className="space-y-6">
              {/* Status */}
              <div className="flex items-center justify-between">
                <Text className="font-medium text-gray-700">
                  {t('filters.status')}
                </Text>
                <StatusBadge status={discrepancy.status} t={t} />
              </div>

              {/* Entity Info */}
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-600">
                    {getEntityIcon(discrepancy.entity_type)}
                  </div>
                  <div>
                    <Text className="font-medium text-gray-900">
                      {t(`entityTypes.${discrepancy.entity_type}`)}
                    </Text>
                    <Text className="text-sm text-gray-500">
                      {discrepancy.entity_type ===
                        DiscrepancyEntityType.INVOICE &&
                      discrepancy.context_data?.invoiceNumber
                        ? `${t('detail.invoiceNumber')}: ${
                            discrepancy.context_data.invoiceNumber
                          }`
                        : `ID: ${discrepancy.entity_id}`}
                    </Text>
                  </div>
                </div>
                {discrepancy.context_data && (
                  <div className="mt-3 space-y-1 border-t border-gray-200 pt-3">
                    {/* Student-specific details */}
                    {discrepancy.entity_type ===
                      DiscrepancyEntityType.STUDENT && (
                      <>
                        {discrepancy.context_data.studentName && (
                          <Text className="text-sm text-gray-600">
                            {t('detail.name')}:{' '}
                            {discrepancy.context_data.studentName}
                          </Text>
                        )}
                        {discrepancy.context_data.studentNumber && (
                          <Text className="text-sm text-gray-600">
                            {t('detail.studentNumber')}:{' '}
                            {discrepancy.context_data.studentNumber}
                          </Text>
                        )}
                        {discrepancy.context_data.email && (
                          <Text className="text-sm text-gray-600">
                            {t('detail.email')}:{' '}
                            {discrepancy.context_data.email}
                          </Text>
                        )}
                        {discrepancy.context_data.telephone && (
                          <Text className="text-sm text-gray-600">
                            {t('detail.telephone')}:{' '}
                            {discrepancy.context_data.telephone}
                          </Text>
                        )}
                        {discrepancy.context_data.className && (
                          <Text className="text-sm text-gray-600">
                            {t('detail.class')}:{' '}
                            {discrepancy.context_data.className}
                          </Text>
                        )}
                      </>
                    )}
                    {/* Benefactor-specific details */}
                    {discrepancy.entity_type ===
                      DiscrepancyEntityType.BENEFACTOR && (
                      <>
                        {discrepancy.context_data.benefactorName && (
                          <Text className="text-sm text-gray-600">
                            {t('detail.name')}:{' '}
                            {discrepancy.context_data.benefactorName}
                          </Text>
                        )}
                        {discrepancy.context_data.email && (
                          <Text className="text-sm text-gray-600">
                            {t('detail.email')}:{' '}
                            {discrepancy.context_data.email}
                          </Text>
                        )}
                        {discrepancy.context_data.telephone && (
                          <Text className="text-sm text-gray-600">
                            {t('detail.telephone')}:{' '}
                            {discrepancy.context_data.telephone}
                          </Text>
                        )}
                        {discrepancy.context_data.contactPerson && (
                          <Text className="text-sm text-gray-600">
                            {t('detail.contactPerson')}:{' '}
                            {discrepancy.context_data.contactPerson}
                          </Text>
                        )}
                        {discrepancy.context_data.benefactorStatus && (
                          <Text className="text-sm text-gray-600">
                            {t('detail.status')}:{' '}
                            {discrepancy.context_data.benefactorStatus}
                          </Text>
                        )}
                      </>
                    )}
                    {/* Invoice-specific details */}
                    {discrepancy.entity_type ===
                      DiscrepancyEntityType.INVOICE && (
                      <>
                        {discrepancy.context_data.studentName && (
                          <Text className="text-sm text-gray-600">
                            {t('detail.student')}:{' '}
                            {discrepancy.context_data.studentName}
                          </Text>
                        )}
                        {discrepancy.context_data.benefactorName && (
                          <Text className="text-sm text-gray-600">
                            {t('detail.benefactor')}:{' '}
                            {discrepancy.context_data.benefactorName}
                          </Text>
                        )}
                        {discrepancy.context_data.invoiceDate && (
                          <Text className="text-sm text-gray-600">
                            {t('detail.invoiceDate')}:{' '}
                            {format(
                              new Date(discrepancy.context_data.invoiceDate),
                              'dd.MM.yyyy',
                              { locale: dateLocale }
                            )}
                          </Text>
                        )}
                        {discrepancy.context_data.invoiceStatus && (
                          <Text className="text-sm text-gray-600">
                            {t('detail.invoiceStatus')}:{' '}
                            {discrepancy.context_data.invoiceStatus}
                          </Text>
                        )}
                      </>
                    )}
                    {/* Appointment-specific details */}
                    {discrepancy.entity_type ===
                      DiscrepancyEntityType.APPOINTMENT && (
                      <>
                        {discrepancy.context_data.studentName && (
                          <Text className="text-sm text-gray-600">
                            {t('detail.student')}:{' '}
                            {discrepancy.context_data.studentName}
                          </Text>
                        )}
                        {discrepancy.context_data.instructorName && (
                          <Text className="text-sm text-gray-600">
                            {t('detail.instructor')}:{' '}
                            {discrepancy.context_data.instructorName}
                          </Text>
                        )}
                        {discrepancy.context_data.appointmentStart && (
                          <Text className="text-sm text-gray-600">
                            {t('detail.appointmentDate')}:{' '}
                            {format(
                              new Date(
                                discrepancy.context_data.appointmentStart
                              ),
                              'dd.MM.yyyy HH:mm',
                              { locale: dateLocale }
                            )}
                            {discrepancy.context_data.appointmentEnd && (
                              <>
                                {' - '}
                                {format(
                                  new Date(
                                    discrepancy.context_data.appointmentEnd
                                  ),
                                  'HH:mm',
                                  { locale: dateLocale }
                                )}
                              </>
                            )}
                          </Text>
                        )}
                        {discrepancy.context_data.productName && (
                          <Text className="text-sm text-gray-600">
                            {t('detail.productName')}:{' '}
                            {discrepancy.context_data.productName}
                          </Text>
                        )}
                        {discrepancy.context_data.appointmentUnits !==
                          undefined &&
                          discrepancy.context_data.appointmentUnits !==
                            null && (
                            <Text className="text-sm text-gray-600">
                              {t('detail.appointmentUnits')}:{' '}
                              {discrepancy.context_data.appointmentUnits}
                            </Text>
                          )}
                        {discrepancy.context_data.expectedFromPriceList && (
                          <Text className="text-sm text-gray-600">
                            {t('detail.expectedPrice')}:{' '}
                            {discrepancy.context_data.expectedFromPriceList}€
                          </Text>
                        )}
                        {(discrepancy.context_data.className ||
                          discrepancy.context_data.classId) && (
                          <Text className="text-sm text-gray-600">
                            {t('detail.class')}:{' '}
                            {discrepancy.context_data.className ||
                              discrepancy.context_data.classId}
                          </Text>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Discrepancy Type */}
              <div>
                <Text className="mb-2 font-medium text-gray-700">
                  {t('detail.discrepancyType')}
                </Text>
                <Badge variant="outline" size="sm">
                  {t(`discrepancyTypes.${discrepancy.discrepancy_type}`)}
                </Badge>
              </div>

              {/* Description */}
              <div>
                <Text className="mb-2 font-medium text-gray-700">
                  {t('detail.description')}
                </Text>
                <Text className="text-gray-600">{discrepancy.description}</Text>
              </div>

              {/* Values Comparison */}
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                <Text className="mb-3 font-medium text-gray-700">
                  {t('detail.valueComparison')}
                </Text>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <Text className="text-sm text-gray-500">
                      {t('detail.stored')}
                    </Text>
                    <Text className="text-lg font-semibold text-gray-900">
                      {discrepancy.stored_value}€
                    </Text>
                  </div>
                  <div className="text-center">
                    <Text className="text-sm text-gray-500">
                      {t('detail.calculated')}
                    </Text>
                    <Text className="text-lg font-semibold text-gray-900">
                      {discrepancy.calculated_value}€
                    </Text>
                  </div>
                  <div className="text-center">
                    <Text className="text-sm text-gray-500">
                      {t('detail.difference')}
                    </Text>
                    <Text className="text-lg font-semibold text-red-600">
                      {discrepancy.difference}€
                    </Text>
                  </div>
                </div>
              </div>

              {/* Breakdown (if available) */}
              {discrepancy.context_data?.breakdown && (
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                  <Text className="mb-3 font-medium text-gray-700">
                    {t('detail.breakdown')}
                  </Text>
                  <div className="space-y-2">
                    {discrepancy.context_data.breakdown.invoiceTotal && (
                      <div className="flex justify-between">
                        <Text className="text-gray-600">
                          {t('detail.invoiceTotal')}
                        </Text>
                        <Text className="font-medium">
                          {discrepancy.context_data.breakdown.invoiceTotal}€
                        </Text>
                      </div>
                    )}
                    {discrepancy.context_data.breakdown.paymentTotal && (
                      <div className="flex justify-between">
                        <Text className="text-gray-600">
                          {t('detail.paymentTotal')}
                        </Text>
                        <Text className="font-medium">
                          {discrepancy.context_data.breakdown.paymentTotal}€
                        </Text>
                      </div>
                    )}
                    {discrepancy.context_data.breakdown.topUpTotal && (
                      <div className="flex justify-between">
                        <Text className="text-gray-600">
                          {t('detail.topUpTotal')}
                        </Text>
                        <Text className="font-medium">
                          {discrepancy.context_data.breakdown.topUpTotal}€
                        </Text>
                      </div>
                    )}
                    {discrepancy.context_data.breakdown.refundTotal && (
                      <div className="flex justify-between">
                        <Text className="text-gray-600">
                          {t('detail.refundTotal')}
                        </Text>
                        <Text className="font-medium">
                          {discrepancy.context_data.breakdown.refundTotal}€
                        </Text>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Timestamps */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Text className="text-gray-500">
                    {t('detail.detectedAt')}
                  </Text>
                  <Text className="font-medium">
                    {format(
                      new Date(discrepancy.detected_at),
                      'dd.MM.yyyy HH:mm',
                      {
                        locale: dateLocale,
                      }
                    )}
                  </Text>
                </div>
                {discrepancy.resolved_at && (
                  <div className="flex justify-between">
                    <Text className="text-gray-500">
                      {t('detail.resolvedAt')}
                    </Text>
                    <Text className="font-medium">
                      {format(
                        new Date(discrepancy.resolved_at),
                        'dd.MM.yyyy HH:mm',
                        {
                          locale: dateLocale,
                        }
                      )}
                    </Text>
                  </div>
                )}
              </div>

              {/* Resolution Info */}
              {(discrepancy.resolved_by || discrepancy.resolution_notes) && (
                <div className="rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-700 dark:bg-green-950/30">
                  {discrepancy.resolved_by && (
                    <>
                      <Text className="mb-2 font-medium text-green-700 dark:text-green-100">
                        {t('detail.resolvedBy')}
                      </Text>
                      <Text className="text-gray-600">
                        {discrepancy.resolved_by.email}
                      </Text>
                    </>
                  )}
                  {discrepancy.resolution_notes && (
                    <div className={cn(discrepancy.resolved_by && 'mt-2 border-t border-green-200 pt-2 dark:border-green-700')}>
                      <Text className={cn(
                        'font-medium text-green-700 dark:text-green-100',
                        discrepancy.resolved_by ? 'hidden' : 'mb-2'
                      )}>
                        {t('detail.resolution')}
                      </Text>
                      <Text className="text-sm text-gray-600">
                        {discrepancy.resolution_notes}
                      </Text>
                    </div>
                  )}
                </div>
              )}

              {/* Reconciliation Run Info */}
              {discrepancy.reconciliation_run && (
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                  <Text className="mb-2 font-medium text-gray-700">
                    {t('detail.reconciliationRun')}
                  </Text>
                  <div className="space-y-1">
                    <Text className="text-sm text-gray-600">
                      {t('detail.runType')}:{' '}
                      {t(`runTypes.${discrepancy.reconciliation_run.run_type}`)}
                    </Text>
                    <Text className="text-sm text-gray-600">
                      {t('detail.trigger')}:{' '}
                      {t(
                        `triggers.${discrepancy.reconciliation_run.triggered_by}`
                      )}
                    </Text>
                    <Text className="text-sm text-gray-600">
                      {t('detail.startedAt')}:{' '}
                      {format(
                        new Date(discrepancy.reconciliation_run.started_at),
                        'dd.MM.yyyy HH:mm',
                        { locale: dateLocale }
                      )}
                    </Text>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          {canResolve && (
            <div className="border-t border-gray-200 px-6 py-4">
              <Button
                color="primary"
                onClick={() => onResolve(discrepancy)}
                className="w-full gap-2"
              >
                <PiNotePencilDuotone className="h-4 w-4" />
                {t('detail.editDiscrepancy')}
              </Button>
            </div>
          )}
        </div>
      )}
    </Drawer>
  );
}
