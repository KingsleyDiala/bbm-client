'use client';

import React, { useState, useMemo } from 'react';
import {
  PiCaretUpBold,
  PiStarFill,
  PiStar,
  PiNotePencilBold,
} from 'react-icons/pi';
import { Disclosure, Tab } from '@headlessui/react';
import { AnimatePresence, motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { TStudent } from 'store/fs-manager/types';
import adkApi, {
  AdkStageProgress,
  AdkTopicProgress,
  StudentAdkProgress,
  AdkStage,
} from '@/data/api/fs-manager/adk-api';
import cn from '@/utils/class-names';
import { Tooltip } from 'rizzui';

interface AdkProps {
  student: TStudent;
}

// ── ADK Stage name mapping ──
const ADK_STAGE_LABELS: Record<
  AdkStage,
  { de: string; en: string }
> = {
  BASIC: { de: 'Grundstufe', en: 'Basic Stage' },
  INTERMEDIATE: { de: 'Aufbaustufe', en: 'Intermediate Stage' },
  ADVANCED: { de: 'Leistungsstufe', en: 'Advanced Stage' },
  SPECIAL_DRIVES: { de: 'Sonderfahrten', en: 'Special Drives' },
  EXAM_PREPARATION: { de: 'Reife-/Teststufe', en: 'Exam Preparation' },
  BASIC_DRIVING_TASKS: {
    de: 'Grundfahraufgaben',
    en: 'Basic Driving Tasks',
  },
};

// ── Star Rating Display ──
function StarRating({ rating, size = 14 }: { rating: number | null; size?: number }) {
  if (rating === null) {
    return <span className="text-xs text-gray-400">—</span>;
  }

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star}>
          {star <= Math.round(rating) ? (
            <PiStarFill
              size={size}
              className="text-amber-400 dark:text-amber-300"
            />
          ) : (
            <PiStar size={size} className="text-gray-300" />
          )}
        </span>
      ))}
    </div>
  );
}

// ── Topic Row ──
function TopicRow({ topic, locale }: { topic: AdkTopicProgress; locale: string }) {
  const name = locale === 'de' ? topic.nameDe : (topic.nameEn || topic.nameDe);
  const hasNotes = topic.notes && topic.notes.length > 0;

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 bg-gray-0 px-3 py-2.5">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {topic.isGrundfahraufgabe && (
          <span className="shrink-0 rounded-full bg-blue-100 px-1.5 py-0.5 text-[10px] font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
            GFA
          </span>
        )}
        <span className="truncate text-sm text-gray-800">
          {name}
        </span>
        {hasNotes && (
          <Tooltip content={() => topic.latestNote || ''} placement="top">
            <PiNotePencilBold
              size={14}
              className="shrink-0 text-gray-400"
            />
          </Tooltip>
        )}
      </div>
      <div className="flex items-center gap-3">
        <span className="text-xs text-gray-500">
          {topic.timesPracticed}x
        </span>
        <StarRating rating={topic.latestRating} />
      </div>
    </div>
  );
}

// ── Stage Section ──
function StageSection({
  stage,
  locale,
}: {
  stage: AdkStageProgress;
  locale: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const label = ADK_STAGE_LABELS[stage.stage]?.[locale as 'de' | 'en'] || stage.stage;

  return (
    <div className="rounded-lg border border-gray-200">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between px-4 py-3"
      >
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-gray-900">
            {label}
          </span>
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
            {stage.completedTopics}/{stage.totalTopics}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {stage.averageRating !== null && (
            <StarRating rating={stage.averageRating} size={12} />
          )}
          <PiCaretUpBold
            className={cn(
              'h-4 w-4 text-gray-500 transition-transform duration-200',
              !isOpen && 'rotate-180'
            )}
          />
        </div>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-1.5 px-3 pb-3">
              {stage.topics.map((topic) => (
                <TopicRow key={topic.id} topic={topic} locale={locale} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Skeleton ──
function AdkSkeleton() {
  return (
    <div className="flex flex-col gap-3 p-2">
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="animate-pulse rounded-lg border border-gray-200 p-4"
        >
          <div className="flex items-center justify-between">
            <div className="h-4 w-1/3 rounded bg-gray-200" />
            <div className="h-4 w-16 rounded bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Main Component ──
export default function Adk({ student }: AdkProps) {
  const { isOpen, toggleDisclosure } = useDisclosureState('adk-disclosure', 'adk-widget', false);
  const locale = (typeof window !== 'undefined' &&
    document.cookie
      .split(';')
      .find((c) => c.trim().startsWith('NEXT_LOCALE='))
      ?.split('=')[1]) || 'de';

  // Get student classes
  const classes = useMemo(
    () => student?.classes?.filter((c: any) => !c.deleted_at) || [],
    [student]
  );
  const [selectedClassIdx, setSelectedClassIdx] = useState(0);
  const selectedClass = classes[selectedClassIdx];

  // Fetch ADK progress for selected class
  const {
    data: progressData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['adk', 'progress', student?.id, selectedClass?.id],
    queryFn: () => adkApi.getStudentProgress(student.id, selectedClass.id),
    enabled: !!student?.id && !!selectedClass?.id,
    staleTime: 1000 * 60 * 5,
  });

  const progress: StudentAdkProgress | undefined = progressData?.data;

  if (!student || classes.length === 0) return null;

  return (
    <Disclosure defaultOpen={isOpen}>
      {() => (
        <div className="w-full rounded-lg bg-gray-100 transition-all duration-200 ease-in-out dark:bg-gray-50 dark:text-gray-800">
          {/* Header */}
          <Disclosure.Button
            onClick={toggleDisclosure}
            className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring dark:bg-gray-100 dark:text-gray-800"
          >
            <div className="flex items-center gap-3">
              <h2>Ausbildungsdiagrammkarte</h2>
              {progress && (
                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                  {progress.totalTopicsPracticed}/{progress.totalTopics}
                </span>
              )}
            </div>
            <PiCaretUpBold
              className={`${isOpen ? 'rotate-180 transform' : ''} h-5 w-5 text-gray-700`}
            />
          </Disclosure.Button>

          <AnimatePresence initial={false}>
            {isOpen && (
              <Disclosure.Panel
                static
                as={motion.div}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="p-4">
                  {/* Class Tabs */}
                  {classes.length > 1 && (
                    <Tab.Group
                      selectedIndex={selectedClassIdx}
                      onChange={setSelectedClassIdx}
                    >
                      <Tab.List className="dark:gray-200 mb-4 flex space-x-1 rounded-lg bg-gray-300 p-1">
                        {classes.map((cls: any) => (
                          <Tab
                            key={cls.id}
                            className={({ selected }) =>
                              cn(
                                'w-full rounded-md py-2.5 text-sm font-medium leading-5 sm:max-w-[50%]',
                                selected
                                  ? 'rounded-md bg-primary text-gray-100 shadow dark:text-gray-900 dark:hover:!text-gray-900'
                                  : 'hover:bg-white/[0.40] hover:text-gray-900 dark:hover:bg-white/[0.12] dark:hover:text-white'
                              )
                            }
                          >
                            {cls.name}
                          </Tab>
                        ))}
                      </Tab.List>
                    </Tab.Group>
                  )}

                  {/* Overall Stats */}
                  {progress && (
                    <div className="mb-4 flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500">
                          {locale === 'de' ? 'Durchschnitt' : 'Average'}:
                        </span>
                        <StarRating rating={progress.overallAverageRating} />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500">
                          {locale === 'de' ? 'Geübt' : 'Practiced'}:
                        </span>
                        <span className="text-sm font-medium text-gray-900">
                          {progress.totalTopicsPracticed}/{progress.totalTopics}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Content */}
                  {isLoading ? (
                    <AdkSkeleton />
                  ) : error ? (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
                      {locale === 'de'
                        ? 'Fehler beim Laden der ADK-Daten'
                        : 'Error loading ADK data'}
                    </div>
                  ) : progress && progress.stages.length > 0 ? (
                    <div className="flex flex-col gap-2">
                      {progress.stages.map((stage) => (
                        <StageSection
                          key={stage.stage}
                          stage={stage}
                          locale={locale}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-lg border border-gray-200 bg-gray-50 p-6 text-center text-sm text-gray-500">
                      {locale === 'de'
                        ? 'Noch keine ADK-Bewertungen vorhanden'
                        : 'No ADK ratings yet'}
                    </div>
                  )}
                </div>
              </Disclosure.Panel>
            )}
          </AnimatePresence>
        </div>
      )}
    </Disclosure>
  );
}
