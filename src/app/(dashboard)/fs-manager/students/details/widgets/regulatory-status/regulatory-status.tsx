'use client';

import React, { useState, useMemo } from 'react';
import { PiCaretUpBold, PiCheckCircleBold, PiWarningCircleBold, PiXCircleBold, PiBookOpenBold } from 'react-icons/pi';
import { Disclosure, Tab } from '@headlessui/react';
import { AnimatePresence, motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { TStudent } from 'store/fs-manager/types';
import { useCommonTranslation } from '@/hooks/use-translation';
import type { CommonKeys, CommonTranslationFn } from '@/types/i18n';
import regulatoryApi, { RegulatoryStatus as RegulatoryStatusType } from '@/data/api/fs-manager/regulatory-api';
import cn from '@/utils/class-names';

interface RegulatoryStatusProps {
  student: TStudent;
}

// --- Skeleton ---
function RegulatoryStatusSkeleton() {
  return (
    <div className="flex flex-col gap-4 p-2">
      {[1, 2, 3].map((i) => (
        <div key={i} className="animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800 p-4">
          <div className="mb-3 h-4 w-1/3 rounded bg-gray-300 dark:bg-gray-700" />
          <div className="mb-2 h-3 w-2/3 rounded bg-gray-300 dark:bg-gray-700" />
          <div className="h-3 w-1/2 rounded bg-gray-300 dark:bg-gray-700" />
        </div>
      ))}
    </div>
  );
}

// --- Progress Bar ---
function ProgressBar({ completed, required }: { completed: number; required: number }) {
  const percentage = required > 0 ? Math.min((completed / required) * 100, 100) : 0;
  const isComplete = completed >= required;

  return (
    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
      <div
        className={cn(
          'h-full rounded-full transition-all duration-300',
          isComplete
            ? 'bg-green-500 dark:bg-green-400'
            : percentage > 0
              ? 'bg-amber-500 dark:bg-amber-400'
              : 'bg-gray-300'
        )}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

// --- Status Icon ---
function StatusIcon({ eligible }: { eligible: boolean }) {
  if (eligible) {
    return <PiCheckCircleBold className="h-5 w-5 text-green-600 dark:text-green-400" />;
  }
  return <PiXCircleBold className="h-5 w-5 text-red-600 dark:text-red-400" />;
}

// --- Grundstoff Section ---
function GrundstoffSection({ data, t }: { data: RegulatoryStatusType; t: CommonTranslationFn }) {
  const { grundstoff } = data;
  const isComplete = grundstoff.isComplete;

  return (
    <div
      className={cn(
        'rounded-lg border p-4',
        isComplete
          ? 'border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/30'
          : 'border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30'
      )}
    >
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <PiBookOpenBold
            className={cn(
              'h-5 w-5',
              isComplete ? 'text-green-600 dark:text-green-400' : 'text-amber-600 dark:text-amber-400'
            )}
          />
          <h4
            className={cn(
              'text-sm font-semibold',
              isComplete ? 'text-green-900 dark:text-green-100' : 'text-amber-900 dark:text-amber-100'
            )}
          >
            {t('regulatory.grundstoffProgress')}
          </h4>
        </div>
        <span
          className={cn(
            'rounded-full px-2 py-0.5 text-xs font-medium',
            isComplete
              ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300'
              : 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300'
          )}
        >
          {isComplete ? t('regulatory.complete') : t('regulatory.incomplete')}
        </span>
      </div>

      <p
        className={cn(
          'mb-2 text-sm',
          isComplete ? 'text-green-700 dark:text-green-300' : 'text-amber-700 dark:text-amber-300'
        )}
      >
        {t('regulatory.topicsCompleted', {
          completed: grundstoff.completedCount,
          required: grundstoff.requiredCount,
        })}
      </p>

      <ProgressBar completed={grundstoff.completedCount} required={grundstoff.requiredCount} />

      {!isComplete && grundstoff.missingTopics.length > 0 && (
        <div className="mt-3">
          <p className="mb-1 text-xs font-medium text-amber-800 dark:text-amber-200">
            {t('regulatory.missingTopics')}:
          </p>
          <ul className="space-y-0.5">
            {grundstoff.missingTopics.map((topic) => (
              <li key={topic.topicNumber} className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-300">
                <PiWarningCircleBold className="h-3 w-3 flex-shrink-0" />
                <span>
                  {t('regulatory.grundstoff')} {topic.topicNumber}: {topic.name}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// --- Theory Eligibility Section ---
function TheorySection({ data, t }: { data: RegulatoryStatusType; t: CommonTranslationFn }) {
  const { theoryEligibility } = data;
  const isEligible = theoryEligibility.eligible;

  return (
    <div
      className={cn(
        'rounded-lg border p-4',
        isEligible
          ? 'border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/30'
          : 'border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30'
      )}
    >
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <StatusIcon eligible={isEligible} />
          <h4
            className={cn(
              'text-sm font-semibold',
              isEligible ? 'text-green-900 dark:text-green-100' : 'text-red-900 dark:text-red-100'
            )}
          >
            {t('regulatory.theoryEligibility')}
          </h4>
        </div>
        <span
          className={cn(
            'rounded-full px-2 py-0.5 text-xs font-medium',
            isEligible
              ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300'
              : 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300'
          )}
        >
          {isEligible ? t('regulatory.eligible') : t('regulatory.notEligible')}
        </span>
      </div>

      <div className="space-y-2">
        {/* Grundstoff progress */}
        <div>
          <p className={cn('text-xs', isEligible ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300')}>
            {t('regulatory.grundstoff')}: {t('regulatory.topicsCompleted', {
              completed: theoryEligibility.grundstoffProgress.completed,
              required: theoryEligibility.grundstoffProgress.required,
            })}
          </p>
          <ProgressBar
            completed={theoryEligibility.grundstoffProgress.completed}
            required={theoryEligibility.grundstoffProgress.required}
          />
        </div>

        {/* Zusatzstoff progress */}
        <div>
          <p className={cn('text-xs', isEligible ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300')}>
            {t('regulatory.zusatzstoff')}: {t('regulatory.topicsCompleted', {
              completed: theoryEligibility.zusatzstoffProgress.completed,
              required: theoryEligibility.zusatzstoffProgress.required,
            })}
          </p>
          <ProgressBar
            completed={theoryEligibility.zusatzstoffProgress.completed}
            required={theoryEligibility.zusatzstoffProgress.required}
          />
        </div>
      </div>

      {!isEligible && theoryEligibility.reasons.length > 0 && (
        <ul className="mt-3 space-y-0.5">
          {theoryEligibility.reasons.map((reason) => (
            <li key={reason} className="flex items-center gap-1.5 text-xs text-red-700 dark:text-red-300">
              <PiXCircleBold className="h-3 w-3 flex-shrink-0" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// --- Training Type Translation Keys (module-level constant) ---
const trainingTypeKeys: Record<string, CommonKeys> = {
  THEORY: 'regulatory.theory',
  PRACTICAL: 'regulatory.practical',
  SPECIAL_RURAL: 'regulatory.specialRural',
  SPECIAL_HIGHWAY: 'regulatory.specialHighway',
  SPECIAL_NIGHT: 'regulatory.specialNight',
  SIMULATOR: 'regulatory.simulator',
  BASIC_DRIVING_TASK: 'regulatory.basicDrivingTask',
  MANUAL_TRANSMISSION: 'regulatory.manualTransmission',
  MANUAL_COMPETENCY: 'regulatory.manualCompetency',
  EXAM_DRIVE: 'regulatory.examDrive',
};

// --- Practical Eligibility Section ---
function PracticalSection({ data, t }: { data: RegulatoryStatusType; t: CommonTranslationFn }) {
  const { practicalEligibility } = data;
  const isEligible = practicalEligibility.eligible;

  return (
    <div
      className={cn(
        'rounded-lg border p-4',
        isEligible
          ? 'border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/30'
          : 'border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30'
      )}
    >
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <StatusIcon eligible={isEligible} />
          <h4
            className={cn(
              'text-sm font-semibold',
              isEligible ? 'text-green-900 dark:text-green-100' : 'text-red-900 dark:text-red-100'
            )}
          >
            {t('regulatory.practicalEligibility')}
          </h4>
        </div>
        <span
          className={cn(
            'rounded-full px-2 py-0.5 text-xs font-medium',
            isEligible
              ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300'
              : 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300'
          )}
        >
          {isEligible ? t('regulatory.eligible') : t('regulatory.notEligible')}
        </span>
      </div>

      {/* Special Drives Breakdown */}
      {practicalEligibility.progress && Object.keys(practicalEligibility.progress).length > 0 && (
        <div className="mt-2">
          <p
            className={cn(
              'mb-2 text-xs font-medium',
              isEligible ? 'text-green-800 dark:text-green-200' : 'text-red-800 dark:text-red-200'
            )}
          >
            {t('regulatory.specialDrives')}:
          </p>
          <div className="space-y-2">
            {Object.entries(practicalEligibility.progress).map(([key, value]) => (
              <div key={key}>
                <div className="flex items-center justify-between">
                  <p className={cn('text-xs', isEligible ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300')}>
                    {trainingTypeKeys[key] ? t(trainingTypeKeys[key]) : key}
                  </p>
                  <p className={cn('text-xs', isEligible ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300')}>
                    {t('regulatory.hoursCompleted', {
                      completed: value.completed,
                      required: value.required,
                    })}
                  </p>
                </div>
                <ProgressBar completed={value.completed} required={value.required} />
              </div>
            ))}
          </div>
        </div>
      )}

      {!isEligible && practicalEligibility.reasons.length > 0 && (
        <ul className="mt-3 space-y-0.5">
          {practicalEligibility.reasons.map((reason) => (
            <li key={reason} className="flex items-center gap-1.5 text-xs text-red-700 dark:text-red-300">
              <PiXCircleBold className="h-3 w-3 flex-shrink-0" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// --- Main Component ---
const RegulatoryStatus: React.FC<RegulatoryStatusProps> = ({ student }) => {
  const { t } = useCommonTranslation();
  const [selectedTabIndex, setSelectedTabIndex] = useState(0);

  const categories = useMemo(() => {
    if (!student?.classes?.length) return {};
    return student.classes
      .sort((a, b) => a.name.localeCompare(b.name))
      .reduce(
        (acc, classItem) => {
          acc[classItem.id] = classItem.name;
          return acc;
        },
        {} as Record<string, string>
      );
  }, [student?.classes]);

  const classIds = useMemo(() => Object.keys(categories), [categories]);
  const selectedClassId = classIds[selectedTabIndex] ?? null;

  const regulatoryQuery = useQuery({
    queryKey: ['regulatory-status', student?.id, selectedClassId],
    queryFn: () => regulatoryApi.getRegulatoryStatus(student.id, selectedClassId ?? ''),
    enabled: !!student?.id && !!selectedClassId,
    staleTime: 60_000,
  });

  const disclosureName = 'regulatory-status';
  const localStorageKey = 'student-detail-view';

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName,
    false
  );

  return (
    <div className="w-full rounded-lg bg-gray-100 transition-all duration-200 ease-in-out dark:bg-gray-50 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring dark:bg-gray-100 dark:text-gray-800"
            >
              <h2>{t('regulatory.title')}</h2>
              <PiCaretUpBold
                className={`${open ? 'rotate-180 transform' : ''} h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key="regulatory-status"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <Disclosure.Panel
                    className="relative w-full rounded-lg px-5 py-5 text-sm text-gray-500"
                    static
                  >
                    {classIds.length === 0 ? (
                      <p className="py-4 text-center text-sm text-gray-500">
                        {t('regulatory.noClasses')}
                      </p>
                    ) : (
                      <Tab.Group
                        selectedIndex={selectedTabIndex}
                        onChange={(index) => setSelectedTabIndex(index)}
                      >
                        <Tab.List className="flex space-x-1 rounded-lg bg-gray-300 p-1">
                          {Object.entries(categories).map(([classId, categoryName]) => (
                            <Tab
                              key={classId}
                              className={({ selected }) =>
                                cn(
                                  'w-full rounded-md py-2.5 text-sm font-medium leading-5 sm:max-w-[50%]',
                                  selected
                                    ? 'rounded-md bg-primary text-gray-100 shadow dark:text-gray-900 dark:hover:!text-gray-900'
                                    : 'hover:bg-white/[0.40] hover:text-gray-900 dark:hover:bg-white/[0.12] dark:hover:text-white'
                                )
                              }
                            >
                              {categoryName}
                            </Tab>
                          ))}
                        </Tab.List>
                        <Tab.Panels className="mt-4">
                          {classIds.map((classId) => (
                            <Tab.Panel key={classId}>
                              {({ selected }) => (
                                <>
                                  {selected && (
                                    <motion.div
                                      key={classId}
                                      initial={{ opacity: 0, translateX: -100 }}
                                      animate={{ opacity: 1, translateX: 0 }}
                                      exit={{ opacity: 0, translateX: -100 }}
                                    >
                                      {regulatoryQuery.isLoading ? (
                                        <RegulatoryStatusSkeleton />
                                      ) : regulatoryQuery.isError ? (
                                        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-center dark:border-red-900 dark:bg-red-950/30">
                                          <PiXCircleBold className="mx-auto mb-2 h-6 w-6 text-red-500 dark:text-red-400" />
                                          <p className="text-sm text-red-700 dark:text-red-300">
                                            {(regulatoryQuery.error as Error)?.message || t('error')}
                                          </p>
                                        </div>
                                      ) : regulatoryQuery.data?.data ? (
                                        <div className="flex flex-col gap-3">
                                          <GrundstoffSection data={regulatoryQuery.data.data} t={t} />
                                          <TheorySection data={regulatoryQuery.data.data} t={t} />
                                          <PracticalSection data={regulatoryQuery.data.data} t={t} />
                                        </div>
                                      ) : null}
                                    </motion.div>
                                  )}
                                </>
                              )}
                            </Tab.Panel>
                          ))}
                        </Tab.Panels>
                      </Tab.Group>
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

export default RegulatoryStatus;
