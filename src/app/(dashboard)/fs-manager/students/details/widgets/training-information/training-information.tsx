import React, { useMemo } from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import type { TStudent } from 'store/fs-manager/types';
import type { TClass } from '@/data/api/helper/fahrschule/class';
import { motion, AnimatePresence } from 'framer-motion';
import { useCommonTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/utils/format-date';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { Badge } from '@/components/ui/badge';
import { getClassIcon } from '@/app/shared/master-data/classes-template/columns';
import { SidebarField } from '@/components/ui/sidebar-field';

const ISSUE_TYPE_KEYS: Record<string, string> = {
  FIRST_ISSUE: 'firstIssue',
  EXTENSION: 'extension',
  CONVERSION: 'conversion',
  REISSUANCE: 'reissuance',
  SCHOOL_TRANSFER: 'schoolTransfer',
  CLASS_UPGRADE: 'classUpgrade',
  KEY_NUMBER: 'keyNumber',
  RENEWAL: 'renewal',
  PROFESSIONAL_QUALIFICATION: 'professionalQualification',
};

interface TrainingInformationProps {
  student: TStudent | undefined;
}

const TrainingInformation: React.FC<TrainingInformationProps> = ({
  student,
}) => {
  const { t } = useCommonTranslation();
  const { isOpen, toggleDisclosure } = useDisclosureState(
    'student-detail-view',
    'training-information',
    true
  );

  const groupedClasses = useMemo(() => {
    if (!student?.classes?.length) return new Map<string, TClass[]>();
    const map = new Map<string, TClass[]>();
    for (const cls of student.classes) {
      const category = cls.category || 'Sonstiges';
      const existing = map.get(category) || [];
      existing.push(cls);
      map.set(category, existing);
    }
    return map;
  }, [student?.classes]);

  const issueTypeLabel = useMemo(() => {
    if (!student?.issue_type) return '------';
    const key = ISSUE_TYPE_KEYS[student.issue_type];
    return key
      ? t(`forms.labels.issueType.${key}` as Parameters<typeof t>[0])
      : student.issue_type;
  }, [student?.issue_type, t]);

  const instructorNames = useMemo(() => {
    if (!student?.driving_instructors?.length) return '------';
    return student.driving_instructors
      .map((i) => `${i.first_name} ${i.last_name}`)
      .join(', ');
  }, [student?.driving_instructors]);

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
                  key={'student-training-info'}
                  initial={{ opacity: 0, height: 1 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <div className="flex flex-col divide-y divide-gray-200 px-5">
                    {/* License Classes */}
                    <div className="py-3">
                      <h5 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        {t('forms.labels.licenseClasses')}
                      </h5>
                      {groupedClasses.size > 0 ? (
                        <div className="flex flex-col gap-2.5">
                          {Array.from(groupedClasses.entries()).map(
                            ([category, classes]) => (
                              <div
                                key={category}
                                className="flex items-start gap-2"
                              >
                                <div className="flex items-center gap-1.5 pt-0.5 [&_svg]:h-4 [&_svg]:w-4">
                                  {getClassIcon(category as any)}
                                  <span className="text-xs font-medium text-gray-600">
                                    {category}
                                  </span>
                                </div>
                                <div className="flex flex-wrap gap-1">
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

                    {/* Issue Type */}
                    <SidebarField
                      label={t('forms.labels.issuance')}
                      value={issueTypeLabel}
                    />

                    {/* Branch */}
                    <SidebarField
                      label={t('forms.labels.branch')}
                      value={student?.branch?.name || '------'}
                    />

                    {/* Price List */}
                    <SidebarField
                      label={t('forms.labels.priceList')}
                      value={student?.price_list?.name || '------'}
                    />

                    {/* Assigned Instructors */}
                    <SidebarField
                      label={t('forms.labels.assignedInstructors')}
                      value={instructorNames}
                    />

                    {/* Application Date */}
                    <SidebarField
                      label={t('forms.labels.applicationDate')}
                      value={
                        student?.application_date
                          ? formatDate(new Date(student.application_date))
                          : '------'
                      }
                    />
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
