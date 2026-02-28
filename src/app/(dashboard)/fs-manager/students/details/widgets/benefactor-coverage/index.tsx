'use client';

import React, { useCallback } from 'react';
import { Disclosure } from '@headlessui/react';
import {
  PiCaretUpBold,
  PiPlus,
  PiTrash,
  PiUsers,
  PiPercent,
} from 'react-icons/pi';
import PencilIcon from '@/components/icons/pencil';
import { AnimatePresence, motion } from 'framer-motion';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { useTranslations } from 'next-intl';
import {
  useStudentBenefactorConfigs,
  useStudentTotalCoverage,
  useDeleteBenefactorConfig,
} from '@/hooks/api/use-benefactor-coverage';
import { TStudentBenefactorConfig } from '@/data/api/helper/fahrschule/credit-transaction-data';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@heroui/react';
import cn from '@/utils/class-names';
import { convertToDecimalPlaces } from '@/utils/convertToDecimalPlaces';
import { TStudent } from 'store/fs-manager/types';
import { BenefactorConfigForm } from '@/components/benefactor-coverage';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';

interface Props {
  student?: TStudent;
  className?: string;
}

/**
 * BenefactorCoverageWidget displays the benefactor coverage configurations for a student.
 * Shows which benefactors cover what percentage of the student's costs.
 */
const BenefactorCoverageWidget = ({
  student,
  className,
}: Props): JSX.Element | null => {
  const studentId = student?.id;
  const disclosureName = 'benefactor-coverage';
  const localStorageKey = 'student-detail-view';
  const t = useTranslations('creditTransactions');

  const { openModal, closeModal } = useStackedModal();

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName,
    false
  );

  // Get benefactors assigned to this student
  const studentBenefactors = student?.benefactors ?? [];

  // Helper to get benefactor name by ID
  const getBenefactorName = React.useCallback(
    (benefactorId: string) => {
      return (
        studentBenefactors.find((b) => b.id === benefactorId)?.name ||
        benefactorId
      );
    },
    [studentBenefactors]
  );

  // Only show loading spinner on initial load, not during background refresh
  const { data: configs, isLoading } = useStudentBenefactorConfigs(studentId);
  const isInitialLoading = isLoading && !configs;
  const {
    totalCoverage,
    hasFullCoverage,
    studentPays,
    hasFixedAmountCoverage,
    activeConfigs,
  } = useStudentTotalCoverage(studentId, {
    benefactorCount: studentBenefactors.length,
  });
  const deleteConfig = useDeleteBenefactorConfig();
  const existingConfigs = configs ?? [];

  // Check if there are benefactors that don't have a config yet
  const hasUnconfiguredBenefactors = React.useMemo(() => {
    const configuredBenefactorIds = new Set(
      existingConfigs.map((config) => config.benefactor_id)
    );
    return studentBenefactors.some((b) => !configuredBenefactorIds.has(b.id));
  }, [existingConfigs, studentBenefactors]);

  // Calculate actual configured percentage coverage (for form validation)
  // This excludes the "implicit 100%" from benefactors without configs
  // Only sum FULL (100%) and PERCENTAGE types from actual configs
  const actualConfiguredCoverage = React.useMemo(() => {
    const now = new Date();
    return (
      existingConfigs
        .filter((config) => {
          if (!config.is_active) return false;
          const validFrom = new Date(config.valid_from);
          if (validFrom > now) return false;
          if (config.valid_until) {
            const validUntil = new Date(config.valid_until);
            if (validUntil < now) return false;
          }
          return true;
        })
        .reduce((sum, config) => {
          if (config.coverage_type === 'FULL') return sum + 100;
          if (config.coverage_type === 'PERCENTAGE')
            return sum + (config.coverage_percentage || 0);
          return sum;
        }, 0) || 0
    );
  }, [existingConfigs]);

  const handleAddConfig = useCallback(() => {
    if (!studentId) return;
    openModal(
      <BenefactorConfigForm
        studentId={studentId}
        benefactors={studentBenefactors}
        existingConfigs={existingConfigs}
        existingCoverageTotal={actualConfiguredCoverage}
        onClose={closeModal}
      />,
      { size: 'xl' }
    );
  }, [
    studentId,
    studentBenefactors,
    existingConfigs,
    actualConfiguredCoverage,
    openModal,
    closeModal,
  ]);

  const handleEditConfig = useCallback(
    (config: TStudentBenefactorConfig) => {
      if (!studentId) return;
      openModal(
        <BenefactorConfigForm
          studentId={studentId}
          benefactors={studentBenefactors}
          editConfig={config}
          existingConfigs={existingConfigs}
          existingCoverageTotal={actualConfiguredCoverage}
          onClose={closeModal}
        />,
        { size: 'xl' }
      );
    },
    [
      studentId,
      studentBenefactors,
      existingConfigs,
      actualConfiguredCoverage,
      openModal,
      closeModal,
    ]
  );

  const handleDelete = (configId: string) => {
    if (confirm(t('benefactorCoverage.deleteConfig') + '?')) {
      deleteConfig.mutate({ configId, studentId });
    }
  };

  const getCoverageTypeLabel = (config: TStudentBenefactorConfig) => {
    switch (config.coverage_type) {
      case 'FULL':
        return t('coverageTypes.FULL');
      case 'PERCENTAGE':
        return `${config.coverage_percentage}%`;
      case 'FIXED_AMOUNT':
        return `${convertToDecimalPlaces(config.fixed_amount || 0)} €`;
      case 'CATEGORY_SPECIFIC':
        return t('coverageTypes.CATEGORY_SPECIFIC');
      default:
        return '-';
    }
  };

  /**
   * Check if a config is currently active (within valid date range)
   */
  const isConfigCurrentlyActive = (config: TStudentBenefactorConfig) => {
    if (!config.is_active) return false;

    const now = new Date();
    const validFrom = new Date(config.valid_from);
    if (validFrom > now) return false;

    if (config.valid_until) {
      const validUntil = new Date(config.valid_until);
      if (validUntil < now) return false;
    }

    return true;
  };

  /**
   * Get status label for a config
   */
  const getConfigStatusLabel = (config: TStudentBenefactorConfig) => {
    if (!config.is_active) {
      return { label: t('benefactorCoverage.status.inactive'), color: 'gray' };
    }

    const now = new Date();
    const validFrom = new Date(config.valid_from);

    if (validFrom > now) {
      return { label: t('benefactorCoverage.status.scheduled'), color: 'blue' };
    }

    if (config.valid_until) {
      const validUntil = new Date(config.valid_until);
      if (validUntil < now) {
        return { label: t('benefactorCoverage.status.expired'), color: 'red' };
      }
    }

    return { label: t('benefactorCoverage.status.active'), color: 'green' };
  };

  // Hide widget if student has no benefactors assigned
  // The widget should be visible when benefactors are assigned, even if no configs exist yet
  if (studentBenefactors.length === 0) {
    return null;
  }

  return (
    <div
      className={cn(
        'w-full rounded-lg bg-gray-100 transition-all duration-200 ease-in-out dark:bg-gray-50 dark:text-gray-800',
        className
      )}
    >
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring dark:bg-gray-100 dark:text-gray-800"
            >
              <div className="flex items-center gap-2">
                <PiUsers className="h-5 w-5 text-gray-600" />
                <h2>{t('benefactorCoverage.title')}</h2>
                {hasFullCoverage && (
                  <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                    {t('benefactorCoverage.fullCoverage')}
                  </span>
                )}
                {!hasFullCoverage &&
                  totalCoverage !== undefined &&
                  totalCoverage > 0 && (
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                      {totalCoverage}% {t('benefactorCoverage.partialCoverage')}
                    </span>
                  )}
              </div>
              <PiCaretUpBold
                className={cn(
                  'h-5 w-5 text-gray-700 transition-transform',
                  open && 'rotate-180'
                )}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key="benefactor-coverage-content"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Disclosure.Panel
                    className="w-full rounded-lg px-5 py-4 text-sm text-gray-600"
                    static
                  >
                    {/* Summary Bar */}
                    <div className="mb-4 rounded-lg border border-gray-200 bg-gray-0 p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div>
                            <span className="text-xs text-gray-500">
                              {t('benefactorCoverage.totalCoverage')}
                            </span>
                            <p className="text-lg font-semibold text-gray-800">
                              {totalCoverage ?? 0}%
                              {hasFixedAmountCoverage && (
                                <span className="ml-1 text-xs font-normal text-gray-500">
                                  + {t('benefactorCoverage.fixedAmounts')}
                                </span>
                              )}
                            </p>
                          </div>
                          <div className="h-8 w-px bg-gray-200" />
                          <div>
                            <span className="text-xs text-gray-500">
                              {t('benefactorCoverage.studentPays')}
                            </span>
                            <p
                              className={cn(
                                'text-lg font-semibold',
                                studentPays === 0
                                  ? 'text-green-600'
                                  : 'text-gray-800'
                              )}
                            >
                              {studentPays}%
                            </p>
                          </div>
                          <div className="h-8 w-px bg-gray-200" />
                          <div>
                            <span className="text-xs text-gray-500">
                              {t('benefactorCoverage.activeConfigs')}
                            </span>
                            <p className="text-lg font-semibold text-gray-800">
                              {activeConfigs?.length ?? 0} /{' '}
                              {configs?.length ?? 0}
                            </p>
                          </div>
                        </div>
                        {hasUnconfiguredBenefactors && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleAddConfig}
                            className="flex items-center gap-1"
                          >
                            <PiPlus className="h-4 w-4" />
                            {t('benefactorCoverage.addConfig')}
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Config List */}
                    {isInitialLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-primary" />
                      </div>
                    ) : configs && configs.length > 0 ? (
                      <div className="space-y-2">
                        {configs.map((config) => {
                          const isActive = isConfigCurrentlyActive(config);
                          const status = getConfigStatusLabel(config);

                          return (
                            <div
                              key={config.id}
                              className={cn(
                                'flex items-center justify-between rounded-lg border bg-gray-0 p-3',
                                !isActive && 'opacity-60'
                              )}
                            >
                              <div className="flex items-center gap-3">
                                <div
                                  className={cn(
                                    'flex h-10 w-10 items-center justify-center rounded-full',
                                    isActive ? 'bg-primary/10' : 'bg-gray-100'
                                  )}
                                >
                                  <PiPercent
                                    className={cn(
                                      'h-5 w-5',
                                      isActive
                                        ? 'text-primary'
                                        : 'text-gray-400'
                                    )}
                                  />
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <p className="font-medium text-gray-800">
                                      {getBenefactorName(config.benefactor_id)}
                                    </p>
                                    <span
                                      className={cn(
                                        'rounded-full px-2 py-0.5 text-xs font-medium',
                                        status.color === 'green' &&
                                          'bg-green-100 text-green-700',
                                        status.color === 'gray' &&
                                          'bg-gray-100 text-gray-600',
                                        status.color === 'blue' &&
                                          'bg-blue-100 text-blue-700',
                                        status.color === 'red' &&
                                          'bg-red-100 text-red-700'
                                      )}
                                    >
                                      {status.label}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 text-xs text-gray-500">
                                    <span>{getCoverageTypeLabel(config)}</span>
                                    <span>•</span>
                                    <span>
                                      {t('benefactorCoverage.priority')}:{' '}
                                      {config.priority}
                                    </span>
                                    {config.max_amount && (
                                      <>
                                        <span>•</span>
                                        <span>
                                          Max:{' '}
                                          {convertToDecimalPlaces(
                                            config.max_amount
                                          )}{' '}
                                          €
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1">
                                <Tooltip
                                  content={t('benefactorCoverage.editConfig')}
                                >
                                  <Button
                                    variant="text"
                                    size="sm"
                                    onClick={() => handleEditConfig(config)}
                                    className="h-8 w-8 p-0"
                                  >
                                    <PencilIcon className="h-4 w-4" />
                                  </Button>
                                </Tooltip>
                                <Tooltip
                                  content={t('benefactorCoverage.deleteConfig')}
                                >
                                  <Button
                                    variant="text"
                                    size="sm"
                                    onClick={() => handleDelete(config.id)}
                                    disabled={deleteConfig.isPending}
                                    className="h-8 w-8 p-0 text-red-500 hover:text-red-600"
                                  >
                                    <PiTrash className="h-4 w-4" />
                                  </Button>
                                </Tooltip>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-8 text-center">
                        <PiUsers className="mb-2 h-10 w-10 text-green-400" />
                        <p className="text-sm font-medium text-gray-600">
                          {t('benefactorCoverage.defaultFullCoverage')}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {t(
                            'benefactorCoverage.defaultFullCoverageDescription'
                          )}
                        </p>
                      </div>
                    )}
                  </Disclosure.Panel>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </Disclosure>
    </div>
  );
};

export default BenefactorCoverageWidget;
