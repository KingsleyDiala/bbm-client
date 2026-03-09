'use client';

import React from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import type { TStudent } from 'store/fs-manager/types';
import { motion, AnimatePresence } from 'framer-motion';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { useCommonTranslation, useFormsTranslation } from '@/hooks/use-translation';

interface GuardianInformationProps {
  student: TStudent | undefined;
}

const GuardianInformation: React.FC<GuardianInformationProps> = ({
  student,
}) => {
  const { t } = useCommonTranslation();
  const { t: tForms } = useFormsTranslation();
  const { isOpen, toggleDisclosure } = useDisclosureState(
    'student-detail-view',
    'guardian-information',
    true
  );

  const hasGuardian = !!(
    student?.guardian_name ||
    student?.guardian_phone ||
    student?.guardian_email
  );

  const hasSecondGuardian = !!(
    student?.second_guardian_name ||
    student?.second_guardian_phone
  );

  if (!hasGuardian) return null;

  const translateRelationship = (rel?: string) => {
    if (!rel) return '------';
    return tForms(
      `studentRegistration.options.guardianRelationship.${rel}` as any
    ) || rel;
  };

  return (
    <div className="w-full overflow-hidden rounded-lg bg-gray-100">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring"
            >
              <h2>{tForms('studentRegistration.labels.guardianInfo')}</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key="guardian-info"
                  initial={{ opacity: 0, height: 1 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <div className="relative flex flex-wrap justify-between gap-6 px-5 py-6">
                    {/* Primary Guardian Header */}
                    <div className="w-full">
                      <h5 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        {tForms('studentRegistration.labels.primaryGuardian')}
                      </h5>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('studentRegistration.labels.guardianName')}:
                      </h5>
                      <p className="truncate text-sm text-gray-700">
                        {student?.guardian_name || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('studentRegistration.labels.guardianPhone')}:
                      </h5>
                      <p className="text-sm text-gray-700 hover:text-primary">
                        {student?.guardian_phone ? (
                          <a href={`tel:${student.guardian_phone}`}>
                            {student.guardian_phone}
                          </a>
                        ) : (
                          '------'
                        )}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('studentRegistration.labels.guardianEmail')}:
                      </h5>
                      <p className="break-words text-sm text-gray-700 hover:text-primary">
                        {student?.guardian_email ? (
                          <a href={`mailto:${student.guardian_email}`}>
                            {student.guardian_email}
                          </a>
                        ) : (
                          '------'
                        )}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms(
                          'studentRegistration.labels.guardianRelationship'
                        )}
                        :
                      </h5>
                      <p className="truncate text-sm text-gray-700">
                        {translateRelationship(student?.guardian_relationship)}
                      </p>
                    </div>

                    {/* Second Guardian */}
                    {hasSecondGuardian && (
                      <>
                        <div className="w-full border-t border-gray-200 pt-4">
                          <h5 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                            {tForms(
                              'studentRegistration.labels.secondGuardian'
                            )}
                          </h5>
                        </div>
                        <div className="relative flex w-[30%] min-w-[350px] items-center">
                          <h5 className="h-fit w-[40%] text-sm font-bold">
                            {tForms(
                              'studentRegistration.labels.secondGuardianName'
                            )}
                            :
                          </h5>
                          <p className="truncate text-sm text-gray-700">
                            {student?.second_guardian_name || '------'}
                          </p>
                        </div>
                        <div className="relative flex w-[30%] min-w-[350px] items-center">
                          <h5 className="h-fit w-[40%] text-sm font-bold">
                            {tForms(
                              'studentRegistration.labels.secondGuardianPhone'
                            )}
                            :
                          </h5>
                          <p className="text-sm text-gray-700 hover:text-primary">
                            {student?.second_guardian_phone ? (
                              <a
                                href={`tel:${student.second_guardian_phone}`}
                              >
                                {student.second_guardian_phone}
                              </a>
                            ) : (
                              '------'
                            )}
                          </p>
                        </div>
                        <div className="relative flex w-[30%] min-w-[350px] items-center">
                          <h5 className="h-fit w-[40%] text-sm font-bold">
                            {tForms(
                              'studentRegistration.labels.secondGuardianRelationship'
                            )}
                            :
                          </h5>
                          <p className="truncate text-sm text-gray-700">
                            {translateRelationship(
                              student?.second_guardian_relationship
                            )}
                          </p>
                        </div>
                      </>
                    )}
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

export default GuardianInformation;
