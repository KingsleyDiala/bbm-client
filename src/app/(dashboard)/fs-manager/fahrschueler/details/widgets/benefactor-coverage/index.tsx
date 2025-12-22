'use client';

import React, { useState, useCallback } from 'react';
import { Disclosure } from '@headlessui/react';
import {
  PiCaretUpBold,
  PiPlus,
  PiPencilSimple,
  PiTrash,
  PiUsers,
  PiPercent,
} from 'react-icons/pi';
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
import { BenefactorConfigModal } from '@/components/benefactor-coverage';
import useBenefactorStore from 'store/fs-manager/benefactors';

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
}: Props): JSX.Element => {
  const studentId = student?.id;
  const disclosureName = 'benefactor-coverage';
  const localStorageKey = 'student-detail-view';
  const t = useTranslations('creditTransactions');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editConfig, setEditConfig] = useState<TStudentBenefactorConfig | null>(
    null
  );

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName,
    false
  );

  const { data: configs, isLoading } = useStudentBenefactorConfigs(studentId);
  const { totalCoverage, hasFullCoverage, studentPays } =
    useStudentTotalCoverage(studentId);
  const deleteConfig = useDeleteBenefactorConfig();
  const benefactorStore = useBenefactorStore();
  const benefactors = benefactorStore.benefactors ?? [];

  const handleAddConfig = useCallback(() => {
    setEditConfig(null);
    setIsModalOpen(true);
  }, []);

  const handleEditConfig = useCallback((config: TStudentBenefactorConfig) => {
    setEditConfig(config);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setEditConfig(null);
  }, []);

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

  return (
    <div
      className={cn(
        'w-full rounded-lg bg-gray-100 transition-all duration-200 ease-in-out',
        className
      )}
    >
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring"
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
                    <div className="mb-4 rounded-lg border border-gray-200 bg-white p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div>
                            <span className="text-xs text-gray-500">
                              {t('benefactorCoverage.totalCoverage')}
                            </span>
                            <p className="text-lg font-semibold text-gray-800">
                              {totalCoverage ?? 0}%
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
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleAddConfig}
                          className="flex items-center gap-1"
                        >
                          <PiPlus className="h-4 w-4" />
                          {t('benefactorCoverage.addConfig')}
                        </Button>
                      </div>
                    </div>

                    {/* Config List */}
                    {isLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-primary" />
                      </div>
                    ) : configs && configs.length > 0 ? (
                      <div className="space-y-2">
                        {configs.map((config) => (
                          <div
                            key={config.id}
                            className={cn(
                              'flex items-center justify-between rounded-lg border bg-white p-3',
                              !config.is_active && 'opacity-50'
                            )}
                          >
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                                <PiPercent className="h-5 w-5 text-primary" />
                              </div>
                              <div>
                                <p className="font-medium text-gray-800">
                                  {config.benefactor?.name ||
                                    `Benefactor ${config.benefactor_id}`}
                                </p>
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                  <span>{getCoverageTypeLabel(config)}</span>
                                  <span>•</span>
                                  <span>Priority: {config.priority}</span>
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
                                  <PiPencilSimple className="h-4 w-4" />
                                </Button>
                              </Tooltip>
                              <Tooltip
                                content={t('benefactorCoverage.deleteConfig')}
                              >
                                <Button
                                  variant="text"
                                  size="sm"
                                  onClick={() => handleDelete(config.id)}
                                  disabled={deleteConfig.isLoading}
                                  className="h-8 w-8 p-0 text-red-500 hover:text-red-600"
                                >
                                  <PiTrash className="h-4 w-4" />
                                </Button>
                              </Tooltip>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 py-8 text-center">
                        <PiUsers className="mb-2 h-10 w-10 text-gray-400" />
                        <p className="text-sm font-medium text-gray-600">
                          {t('benefactorCoverage.noConfigs')}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {t('benefactorCoverage.noConfigsDescription')}
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleAddConfig}
                          className="mt-4 flex items-center gap-1"
                        >
                          <PiPlus className="h-4 w-4" />
                          {t('benefactorCoverage.addConfig')}
                        </Button>
                      </div>
                    )}
                  </Disclosure.Panel>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </Disclosure>

      {/* Benefactor Config Modal */}
      {studentId && (
        <BenefactorConfigModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          studentId={studentId}
          benefactors={benefactors}
          editConfig={editConfig}
          existingCoverageTotal={totalCoverage ?? 0}
        />
      )}
    </div>
  );
};

export default BenefactorCoverageWidget;
