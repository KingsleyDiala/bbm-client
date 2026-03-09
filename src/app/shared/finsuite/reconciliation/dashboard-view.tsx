'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import MetricCard from '@/components/cards/metric-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import { Title } from '@/components/ui/text';
import { Loader } from '@/components/ui/loader';
import { ActionIcon } from '@/components/ui/action-icon';
import cn from '@/utils/class-names';
import { routes } from '@/config/routes';
import { useTranslations } from 'next-intl';
import { format, formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';
import {
  PiWarningCircleDuotone,
  PiClockDuotone,
  PiCheckCircleDuotone,
  PiListChecksDuotone,
  PiPlayDuotone,
  PiArrowRightBold,
  PiClockCountdownDuotone,
} from 'react-icons/pi';
import {
  useReconciliationDashboard,
  useTriggerReconciliation,
  useDiscrepancies,
} from '@/hooks/api/use-reconciliation';
import {
  ReconciliationRunStatus,
  ReconciliationTrigger,
  DiscrepancyStatus,
} from '@/types/reconciliation';

// ============================================================================
// TYPES
// ============================================================================

interface DashboardViewProps {
  className?: string;
}

// ============================================================================
// HELPER COMPONENTS
// ============================================================================

function StatCardSkeleton() {
  return (
    <div className="animate-pulse rounded-xl border border-gray-200 bg-gray-0 p-5 lg:p-6">
      <div className="flex items-center">
        <div className="h-12 w-12 rounded-lg bg-gray-200" />
        <div className="ps-3">
          <div className="mb-2 h-4 w-24 rounded bg-gray-200" />
          <div className="h-6 w-16 rounded bg-gray-200" />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: ReconciliationRunStatus }) {
  const t = useTranslations('reconciliation');
  const colorMap: Record<
    ReconciliationRunStatus,
    'success' | 'warning' | 'danger' | 'info'
  > = {
    [ReconciliationRunStatus.COMPLETED]: 'success',
    [ReconciliationRunStatus.COMPLETED_WITH_ERRORS]: 'warning',
    [ReconciliationRunStatus.RUNNING]: 'info',
    [ReconciliationRunStatus.FAILED]: 'danger',
  };

  return (
    <Badge color={colorMap[status]} variant="flat" size="sm">
      {t(`runStatus.${status}` as any)}
    </Badge>
  );
}

function TriggerBadge({ trigger }: { trigger: ReconciliationTrigger }) {
  const t = useTranslations('reconciliation');

  return (
    <Badge variant="outline" size="sm" className="text-gray-600">
      {t(`triggers.${trigger}` as any)}
    </Badge>
  );
}

// ============================================================================
// PROGRESS COMPONENT
// ============================================================================

function ReconciliationProgress({
  progress,
  onStop,
}: {
  progress: {
    runId: string;
    status: string;
    entitiesChecked: number;
    percentComplete: number;
    discrepanciesFound: number;
  };
  onStop: () => void;
}) {
  const t = useTranslations('reconciliation');
  return (
    <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Loader size="sm" />
          <div>
            <Text className="font-medium text-gray-900 dark:text-blue-100">
              {t('progress.running')}
            </Text>
            <Text className="text-sm text-gray-600 dark:text-blue-300">
              {progress.entitiesChecked} {t('runs.entitiesChecked')} •{' '}
              {progress.discrepanciesFound} {t('runs.discrepanciesFound')}
            </Text>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onStop}
          className="text-gray-600"
        >
          {t('progress.cancel')}
        </Button>
      </div>
      <div className="mt-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600 dark:text-blue-300">{t('progress.percentComplete')}</span>
          <span className="font-medium dark:text-blue-100">{progress.percentComplete}%</span>
        </div>
        <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-blue-100 dark:bg-blue-900">
          <div
            className="h-full rounded-full bg-blue-500 transition-all duration-300 dark:bg-blue-400"
            style={{ width: `${progress.percentComplete}%` }}
          />
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function ReconciliationDashboard({
  className,
}: DashboardViewProps) {
  const t = useTranslations('reconciliation');

  // Fetch dashboard data
  const { data: dashboard, isLoading: dashboardLoading } =
    useReconciliationDashboard();

  // Fetch recent discrepancies
  const { data: discrepanciesData, isLoading: discrepanciesLoading } =
    useDiscrepancies({
      pageSize: 5,
      status: DiscrepancyStatus.PENDING,
    });

  // Trigger reconciliation mutation
  const {
    mutate: triggerReconciliation,
    isPending: isTriggering,
    progress,
    stopPolling,
  } = useTriggerReconciliation();

  // Stats data from dashboard
  const stats = useMemo(() => {
    if (!dashboard?.discrepancies) return null;
    const d = dashboard.discrepancies;
    return [
      {
        id: 'pending',
        title: t('stats.pending'),
        metric: d.pending,
        icon: <PiWarningCircleDuotone className="h-6 w-6 text-orange-500" />,
        iconClassName: 'bg-orange-100',
        description: t('stats.pendingDescription'),
      },
      {
        id: 'under-review',
        title: t('stats.underReview'),
        metric: d.underReview,
        icon: <PiClockDuotone className="h-6 w-6 text-blue-500" />,
        iconClassName: 'bg-blue-100',
        description: t('stats.underReviewDescription'),
      },
      {
        id: 'resolved-today',
        title: t('stats.resolvedToday'),
        metric: d.resolvedToday,
        icon: <PiCheckCircleDuotone className="h-6 w-6 text-green-500" />,
        iconClassName: 'bg-green-100',
        description: t('stats.resolvedTodayDescription'),
      },
      {
        id: 'total-unresolved',
        title: t('stats.totalUnresolved'),
        metric: d.totalUnresolved,
        icon: <PiListChecksDuotone className="h-6 w-6 text-red-500" />,
        iconClassName: 'bg-red-100',
        description: t('stats.totalUnresolvedDescription'),
      },
    ];
  }, [dashboard, t]);

  // Last run info
  const lastRun = dashboard?.lastRun;

  // Handle trigger reconciliation
  const handleTriggerReconciliation = () => {
    triggerReconciliation();
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header with action */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Title as="h5" className="text-lg font-semibold">
            {t('dashboard.title')}
          </Title>
          <Text className="text-gray-500">{t('dashboard.description')}</Text>
        </div>
        <div className="flex items-center gap-3">
          <Link href={routes.fsManager.finSuite.reconciliation.discrepancies}>
            <Button variant="outline" className="gap-2">
              {t('dashboard.allDiscrepancies')}
              <PiArrowRightBold className="h-4 w-4" />
            </Button>
          </Link>
          <Button
            color="primary"
            onClick={handleTriggerReconciliation}
            disabled={isTriggering || !!progress}
            className="gap-2"
          >
            {isTriggering ? (
              <Loader size="sm" />
            ) : (
              <PiPlayDuotone className="h-4 w-4" />
            )}
            {t('dashboard.triggerButton')}
          </Button>
        </div>
      </div>

      {/* Progress indicator when running */}
      {progress && (
        <ReconciliationProgress progress={progress} onStop={stopPolling} />
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <StatCardSkeleton key={i} />
            ))
          : stats?.map((stat) => (
              <MetricCard
                key={stat.id}
                title={stat.title}
                metric={stat.metric}
                icon={stat.icon}
                iconClassName={stat.iconClassName}
                rounded="lg"
                metricClassName="text-2xl mt-1"
                info={
                  <Text className="mt-1 text-sm text-gray-500">
                    {stat.description}
                  </Text>
                }
              />
            ))}
      </div>

      {/* Last run info */}
      {lastRun && (
        <div className="rounded-xl border border-gray-200 bg-gray-0 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100">
                <PiClockCountdownDuotone className="h-6 w-6 text-gray-600" />
              </div>
              <div>
                <Text className="font-medium text-gray-900">
                  {t('lastRun.title')}
                </Text>
                <Text className="text-sm text-gray-500">
                  {formatDistanceToNow(new Date(lastRun.startedAt), {
                    addSuffix: true,
                    locale: de,
                  })}{' '}
                  • {lastRun.entitiesChecked} {t('lastRun.entitiesChecked')}
                </Text>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={lastRun.status} />
              <TriggerBadge trigger={lastRun.triggeredBy} />
              {lastRun.discrepanciesFound > 0 && (
                <Badge color="danger" variant="flat">
                  {lastRun.discrepanciesFound} {t('discrepancies.title')}
                </Badge>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Recent pending discrepancies */}
      <div className="rounded-xl border border-gray-200 bg-gray-0">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <Title as="h6" className="font-semibold">
            {t('discrepancies.recentPending')}
          </Title>
          <Link href={routes.fsManager.finSuite.reconciliation.discrepancies}>
            <Button variant="text" size="sm" className="gap-1 text-primary">
              {t('discrepancies.viewAll')}
              <PiArrowRightBold className="h-3 w-3" />
            </Button>
          </Link>
        </div>
        <div className="p-5">
          {discrepanciesLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader />
            </div>
          ) : discrepanciesData?.discrepancies.length === 0 ? (
            <div className="py-8 text-center">
              <PiCheckCircleDuotone className="mx-auto h-12 w-12 text-green-500" />
              <Text className="mt-2 font-medium text-gray-900">
                {t('discrepancies.noDiscrepancies')}
              </Text>
              <Text className="text-sm text-gray-500">
                {t('discrepancies.allMatched')}
              </Text>
            </div>
          ) : (
            <div className="space-y-3">
              {discrepanciesData?.discrepancies.map((discrepancy) => (
                <div
                  key={discrepancy.id}
                  className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 p-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100">
                      <PiWarningCircleDuotone className="h-5 w-5 text-orange-500" />
                    </div>
                    <div>
                      <Text className="font-medium text-gray-900">
                        {t(`entityTypes.${discrepancy.entity_type}` as any)}
                      </Text>
                      <Text className="text-sm text-gray-500">
                        {discrepancy.description.substring(0, 60)}...
                      </Text>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <Text className="font-medium text-red-600">
                        {t('discrepancies.difference')}:{' '}
                        {discrepancy.difference}€
                      </Text>
                      <Text className="text-xs text-gray-500">
                        {format(
                          new Date(discrepancy.detected_at),
                          'dd.MM.yyyy HH:mm'
                        )}
                      </Text>
                    </div>
                    <Link
                      href={`${routes.fsManager.finSuite.reconciliation.discrepancies}?id=${discrepancy.id}`}
                    >
                      <ActionIcon
                        variant="outline"
                        size="sm"
                        className="text-gray-500 hover:text-gray-700"
                      >
                        <PiArrowRightBold className="h-4 w-4" />
                      </ActionIcon>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link href={routes.fsManager.finSuite.reconciliation.discrepancies}>
          <div className="group cursor-pointer rounded-xl border border-gray-200 bg-gray-0 p-5 transition-all hover:border-primary hover:shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100">
                  <PiWarningCircleDuotone className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                  <Text className="font-medium text-gray-900 group-hover:text-primary">
                    {t('quickLinks.manageDiscrepancies')}
                  </Text>
                  <Text className="text-sm text-gray-500">
                    {t('quickLinks.manageDiscrepanciesDescription')}
                  </Text>
                </div>
              </div>
              <PiArrowRightBold className="h-5 w-5 text-gray-400 transition-transform group-hover:translate-x-1 group-hover:text-primary" />
            </div>
          </div>
        </Link>

        <Link href={routes.fsManager.finSuite.reconciliation.runs}>
          <div className="group cursor-pointer rounded-xl border border-gray-200 bg-gray-0 p-5 transition-all hover:border-primary hover:shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                  <PiClockCountdownDuotone className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <Text className="font-medium text-gray-900 group-hover:text-primary">
                    {t('quickLinks.reconciliationRuns')}
                  </Text>
                  <Text className="text-sm text-gray-500">
                    {t('quickLinks.reconciliationRunsDescription')}
                  </Text>
                </div>
              </div>
              <PiArrowRightBold className="h-5 w-5 text-gray-400 transition-transform group-hover:translate-x-1 group-hover:text-primary" />
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
