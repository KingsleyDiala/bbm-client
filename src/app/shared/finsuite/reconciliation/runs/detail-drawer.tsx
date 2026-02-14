'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Title } from '@/components/ui/text';
import { ActionIcon } from '@/components/ui/action-icon';
import { Drawer } from '@/components/ui/drawer';
import { format, formatDuration, intervalToDuration } from 'date-fns';
import { de } from 'date-fns/locale';
import { routes } from '@/config/routes';
import {
  PiXBold,
  PiClockCountdownDuotone,
  PiCheckCircleDuotone,
  PiWarningCircleDuotone,
  PiXCircleDuotone,
  PiClockDuotone,
  PiArrowRightBold,
  PiUsersDuotone,
  PiBuildingsDuotone,
  PiReceiptDuotone,
  PiCalendarDuotone,
  PiListDuotone,
} from 'react-icons/pi';
import {
  ReconciliationRun,
  ReconciliationRunStatus,
} from '@/types/reconciliation';

// ============================================================================
// TYPES
// ============================================================================

interface DetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  run: ReconciliationRun | null;
}

// ============================================================================
// BADGE HELPERS
// ============================================================================

function StatusBadge({ status }: { status: ReconciliationRunStatus }) {
  const t = useTranslations('reconciliation');

  const config: Record<
    ReconciliationRunStatus,
    {
      color: 'success' | 'warning' | 'danger' | 'info';
      icon: JSX.Element;
      labelKey: string;
    }
  > = {
    [ReconciliationRunStatus.COMPLETED]: {
      color: 'success',
      icon: <PiCheckCircleDuotone className="h-4 w-4" />,
      labelKey: 'COMPLETED',
    },
    [ReconciliationRunStatus.COMPLETED_WITH_ERRORS]: {
      color: 'warning',
      icon: <PiWarningCircleDuotone className="h-4 w-4" />,
      labelKey: 'COMPLETED_WITH_ERRORS',
    },
    [ReconciliationRunStatus.RUNNING]: {
      color: 'info',
      icon: <PiClockDuotone className="h-4 w-4" />,
      labelKey: 'RUNNING',
    },
    [ReconciliationRunStatus.FAILED]: {
      color: 'danger',
      icon: <PiXCircleDuotone className="h-4 w-4" />,
      labelKey: 'FAILED',
    },
  };

  const { color, icon, labelKey } = config[status];

  return (
    <Badge color={color} variant="flat" size="sm" className="gap-1.5">
      {icon}
      {t(`runStatus.${labelKey}`)}
    </Badge>
  );
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function formatDurationMs(ms: number | null): string {
  if (!ms) return '-';

  const duration = intervalToDuration({ start: 0, end: ms });

  if (ms < 1000) return `${ms} ms`;
  if (ms < 60000) return `${Math.round(ms / 1000)} s`;

  return formatDuration(duration, {
    format: ['minutes', 'seconds'],
    locale: de,
  });
}

// ============================================================================
// COMPONENT
// ============================================================================

export default function RunDetailDrawer({
  isOpen,
  onClose,
  run,
}: DetailDrawerProps) {
  const t = useTranslations('reconciliation');
  const tCommon = useTranslations('common');

  if (!run) return null;

  const summary = run.summary;

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      overlayClassName="dark:bg-opacity-40 dark:backdrop-blur-md"
      containerClassName="dark:bg-gray-100"
      className="z-[9999]"
    >
      <div className="flex h-full flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-500">
              <PiClockCountdownDuotone className="h-5 w-5" />
            </div>
            <div>
              <Title as="h5" className="font-semibold">
                {t('detail.reconciliationRun')}
              </Title>
              <Text className="text-sm text-gray-500">
                ID: {run.id.substring(0, 8)}...
              </Text>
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
                {tCommon('status')}
              </Text>
              <StatusBadge status={run.status} />
            </div>

            {/* Run Info */}
            <div className="space-y-3">
              <div className="flex justify-between">
                <Text className="text-gray-500">{t('filters.type')}</Text>
                <Text className="font-medium">
                  {t(`runTypes.${run.run_type}`)}
                </Text>
              </div>
              <div className="flex justify-between">
                <Text className="text-gray-500">{tCommon('trigger')}</Text>
                <Text className="font-medium">
                  {t(`triggers.${run.triggered_by}`)}
                </Text>
              </div>
              <div className="flex justify-between">
                <Text className="text-gray-500">{t('detail.detectedAt')}</Text>
                <Text className="font-medium">
                  {format(new Date(run.started_at), 'dd.MM.yyyy HH:mm:ss', {
                    locale: de,
                  })}
                </Text>
              </div>
              {run.completed_at && (
                <div className="flex justify-between">
                  <Text className="text-gray-500">
                    {t('detail.resolvedAt')}
                  </Text>
                  <Text className="font-medium">
                    {format(new Date(run.completed_at), 'dd.MM.yyyy HH:mm:ss', {
                      locale: de,
                    })}
                  </Text>
                </div>
              )}
              <div className="flex justify-between">
                <Text className="text-gray-500">{tCommon('duration')}</Text>
                <Text className="font-medium">
                  {formatDurationMs(run.duration_ms)}
                </Text>
              </div>
            </div>

            {/* Statistics */}
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <Text className="mb-3 font-medium text-gray-700">
                {t('summary.title')}
              </Text>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <Text className="text-2xl font-semibold text-gray-900">
                    {run.entities_checked.toLocaleString('de-DE')}
                  </Text>
                  <Text className="text-sm text-gray-500">
                    {t('runs.entitiesChecked')}
                  </Text>
                </div>
                <div className="text-center">
                  <Text
                    className={`text-2xl font-semibold ${
                      run.discrepancies_found > 0
                        ? 'text-red-600'
                        : 'text-green-600'
                    }`}
                  >
                    {run.discrepancies_found}
                  </Text>
                  <Text className="text-sm text-gray-500">
                    {t('runs.discrepanciesFound')}
                  </Text>
                </div>
              </div>
            </div>

            {/* Summary Breakdown */}
            {summary && (
              <div className="space-y-3">
                <Text className="font-medium text-gray-700">
                  {t('summary.title')}
                </Text>

                {summary.students && (
                  <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-3">
                    <div className="flex items-center gap-2">
                      <PiUsersDuotone className="h-5 w-5 text-blue-500" />
                      <Text className="font-medium">
                        {t('summary.students')}
                      </Text>
                    </div>
                    <div className="text-right">
                      <Text className="text-sm text-gray-600">
                        {summary.students.checked}/{summary.students.total}{' '}
                        {t('summary.checked')}
                      </Text>
                      {summary.students.discrepancies > 0 && (
                        <Text className="text-sm font-medium text-red-600">
                          {summary.students.discrepancies}{' '}
                          {t('summary.discrepancies')}
                        </Text>
                      )}
                    </div>
                  </div>
                )}

                {summary.benefactors && (
                  <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-3">
                    <div className="flex items-center gap-2">
                      <PiBuildingsDuotone className="h-5 w-5 text-purple-500" />
                      <Text className="font-medium">
                        {t('summary.benefactors')}
                      </Text>
                    </div>
                    <div className="text-right">
                      <Text className="text-sm text-gray-600">
                        {summary.benefactors.checked}/
                        {summary.benefactors.total} {t('summary.checked')}
                      </Text>
                      {summary.benefactors.discrepancies > 0 && (
                        <Text className="text-sm font-medium text-red-600">
                          {summary.benefactors.discrepancies}{' '}
                          {t('summary.discrepancies')}
                        </Text>
                      )}
                    </div>
                  </div>
                )}

                {summary.invoices && (
                  <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-3">
                    <div className="flex items-center gap-2">
                      <PiReceiptDuotone className="h-5 w-5 text-green-500" />
                      <Text className="font-medium">
                        {t('summary.invoices')}
                      </Text>
                    </div>
                    <div className="text-right">
                      <Text className="text-sm text-gray-600">
                        {summary.invoices.checked}/{summary.invoices.total}{' '}
                        {t('summary.checked')}
                      </Text>
                      {summary.invoices.discrepancies > 0 && (
                        <Text className="text-sm font-medium text-red-600">
                          {summary.invoices.discrepancies}{' '}
                          {t('summary.discrepancies')}
                        </Text>
                      )}
                    </div>
                  </div>
                )}

                {summary.appointments && (
                  <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-3">
                    <div className="flex items-center gap-2">
                      <PiCalendarDuotone className="h-5 w-5 text-orange-500" />
                      <Text className="font-medium">
                        {t('summary.appointments')}
                      </Text>
                    </div>
                    <div className="text-right">
                      <Text className="text-sm text-gray-600">
                        {summary.appointments.checked}/
                        {summary.appointments.total} {t('summary.checked')}
                      </Text>
                      {summary.appointments.discrepancies > 0 && (
                        <Text className="text-sm font-medium text-red-600">
                          {summary.appointments.discrepancies}{' '}
                          {t('summary.discrepancies')}
                        </Text>
                      )}
                    </div>
                  </div>
                )}

                {summary.ledger && (
                  <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-3">
                    <div className="flex items-center gap-2">
                      <PiListDuotone className="h-5 w-5 text-gray-500" />
                      <Text className="font-medium">{t('summary.ledger')}</Text>
                    </div>
                    <div className="text-right">
                      <Text className="text-sm text-gray-600">
                        {summary.ledger.entriesChecked}{' '}
                        {t('summary.entriesChecked')}
                      </Text>
                      {summary.ledger.brokenChains > 0 && (
                        <Text className="text-sm font-medium text-red-600">
                          {summary.ledger.brokenChains}{' '}
                          {t('summary.brokenChains')}
                        </Text>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Error Message */}
            {run.error_message && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                <Text className="mb-2 font-medium text-red-700">
                  {tCommon('errorMessage')}
                </Text>
                <Text className="text-sm text-red-600">
                  {run.error_message}
                </Text>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        {run.discrepancies_found > 0 && (
          <div className="border-t border-gray-200 px-6 py-4">
            <Link href={routes.fsManager.finSuite.reconciliation.discrepancies}>
              <Button className="w-full gap-2">
                {t('discrepancies.viewAll')}
                <PiArrowRightBold className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        )}
      </div>
    </Drawer>
  );
}
