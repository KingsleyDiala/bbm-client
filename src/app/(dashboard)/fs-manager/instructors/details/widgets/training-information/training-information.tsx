import React, { useMemo } from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import type { TInstructor } from 'store/fs-manager/types';
import type { TClass } from '@/data/api/helper/fahrschule/class';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDate } from '@/utils/format-date';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { Badge } from '@/components/ui/badge';
import { getClassIcon } from '@/app/shared/master-data/classes-template/columns';

interface TrainingInformationProps {
  instructor: TInstructor | undefined;
}

const TrainingInformation: React.FC<TrainingInformationProps> = ({
  instructor,
}) => {
  const { t } = useCommonTranslation();
  const { isOpen, toggleDisclosure } = useDisclosureState(
    'instructor-detail-view',
    'training-information',
    true
  );

  const groupedClasses = useMemo(() => {
    if (!instructor?.classes?.length) return new Map<string, TClass[]>();
    const map = new Map<string, TClass[]>();
    for (const cls of instructor.classes) {
      const category = cls.category || 'Sonstiges';
      const existing = map.get(category) || [];
      existing.push(cls);
      map.set(category, existing);
    }
    return map;
  }, [instructor?.classes]);

  return (
    <div className="w-full overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-50 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring dark:bg-gray-100 dark:text-gray-800"
            >
              <h2>{t('forms.labels.trainingInformation')}</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key={'training-info'}
                  initial={{ opacity: 0, height: 1 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <div className="relative flex flex-wrap justify-between gap-4 px-5 py-6">
                    {/* License Classes — full width */}
                    <div className="w-full">
                      <h5 className="mb-3 text-sm font-bold">
                        {t('forms.labels.licenseClasses')}:
                      </h5>
                      {groupedClasses.size > 0 ? (
                        <div className="flex flex-col gap-3">
                          {Array.from(groupedClasses.entries()).map(
                            ([category, classes]) => (
                              <div
                                key={category}
                                className="flex items-start gap-2"
                              >
                                <div className="flex items-center gap-1.5 pt-0.5 [&_svg]:h-5 [&_svg]:w-5">
                                  {getClassIcon(category as any)}
                                  <span className="text-xs font-medium text-gray-600">
                                    {category}
                                  </span>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  {classes.map((cls) => (
                                    <Badge
                                      key={cls.id}
                                      variant="flat"
                                      color={
                                        cls.is_active ? 'primary' : 'DEFAULT'
                                      }
                                      size="sm"
                                    >
                                      {cls.name}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )
                          )}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-700">
                          {t('forms.labels.noClassesAssigned')}
                        </p>
                      )}
                    </div>

                    {/* Active Since */}
                    <div className="relative grid min-h-[40px] w-[32%] min-w-[350px] grid-cols-3 items-center">
                      <h5 className="h-fit text-sm font-bold">
                        {t('forms.labels.activeSince')}:
                      </h5>
                      <p className="col-span-2 text-sm text-gray-700">
                        {formatDate(instructor?.active_since)}
                      </p>
                    </div>

                    {/* Active Till */}
                    <div className="relative grid min-h-[40px] w-[32%] min-w-[350px] grid-cols-3 items-center">
                      <h5 className="h-fit text-sm font-bold">
                        {t('forms.labels.activeTill')}:
                      </h5>
                      <p className="col-span-2 text-sm text-gray-700">
                        {instructor?.active_till
                          ? formatDate(instructor.active_till)
                          : '------'}
                      </p>
                    </div>

                    {/* Branches */}
                    <div className="relative grid min-h-[40px] w-[32%] min-w-[350px] grid-cols-3 items-center">
                      <h5 className="h-fit text-sm font-bold">
                        {t('forms.labels.branch')}:
                      </h5>
                      <p
                        className="col-span-2 truncate text-sm text-gray-700"
                        title={
                          instructor?.branches?.length
                            ? instructor.branches.map((b) => b.name).join(', ')
                            : '------'
                        }
                      >
                        {instructor?.branches?.length
                          ? instructor.branches.map((b) => b.name).join(', ')
                          : '------'}
                      </p>
                    </div>

                    {/* Secondary Location */}
                    <div className="relative grid min-h-[40px] w-[32%] min-w-[350px] grid-cols-3 items-center">
                      <h5 className="h-fit text-sm font-bold">
                        {t('forms.labels.secondaryLocation')}:
                      </h5>
                      <p
                        className="col-span-2 truncate text-sm text-gray-700"
                        title={instructor?.also_active_at || '------'}
                      >
                        {instructor?.also_active_at || '------'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </Disclosure>
    </div>
  );
};

export default TrainingInformation;
