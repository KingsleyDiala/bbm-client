'use client';

import React from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import type { TStudent } from 'store/fs-manager/types';
import { motion, AnimatePresence } from 'framer-motion';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { useCommonTranslation } from '@/hooks/use-translation';
import { Popover } from '@/components/ui/popover';
import { PiInfoBold } from 'react-icons/pi';
import { createSafeMarkup } from '@/utils/sanitize-html';

interface PersonalInformationProps {
  student: TStudent | undefined;
}

const PersonalInformation: React.FC<PersonalInformationProps> = ({
  student,
}) => {
  const { t } = useCommonTranslation();
  const disclosureName = 'personal-information';
  const localStorageKey = 'student-detail-view';

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName,
    true
  );

  const additionalInfo1 = student?.extra_personal_info || '';
  const additionalInfo2 = student?.extra_training_info || '';
  const shouldShowPopover1 = additionalInfo1.length > 100;
  const shouldShowPopover2 = additionalInfo2.length > 100;

  // Note: HTML sanitization is handled by createSafeMarkup from @/utils/sanitize-html

  return (
    <div className="w-full overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-50 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className=" flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring  dark:bg-gray-100 dark:text-gray-800"
            >
              <h2>{t('forms.labels.personalInformation')}</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key={'personal-info'}
                  initial={{ opacity: 0, height: 1 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <div className="relative flex flex-wrap justify-between gap-6 px-5 py-6">
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.firstName')}:
                      </h5>
                      <p
                        className="truncate text-sm text-gray-700"
                        title={student?.first_name || '------'}
                      >
                        {student?.first_name || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.middleName')}:
                      </h5>
                      <p
                        className="truncate text-sm text-gray-700"
                        title={student?.middle_name || '------'}
                      >
                        {student?.middle_name || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.lastName')}:
                      </h5>
                      <p
                        className="truncate text-sm text-gray-700"
                        title={student?.last_name || '------'}
                      >
                        {student?.last_name || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.birthday')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {new Date(
                          student?.birthday as string
                        ).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.birthPlace')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {student?.place_of_birth || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.email')}:
                      </h5>
                      <p className="break-words text-sm text-gray-700 hover:text-primary">
                        <a href={`mailto:${student?.email}`}>
                          {student?.email}
                        </a>
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.telephone')}:
                      </h5>
                      <p className="text-sm text-gray-700 hover:text-primary">
                        <a href={`tel:+${student?.telephone}`}>
                          +{student?.telephone}
                        </a>
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.registrationDate')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {new Date(
                          student?.registered_at as string
                        ).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-start">
                      <h5 className="h-fit w-[40%] pt-0.5 text-sm font-bold">
                        {t('forms.labels.address')}:
                      </h5>
                      <p className="break-words text-sm text-gray-700">
                        {student?.address || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.postalCode')}:
                      </h5>
                      <p
                        className="truncate text-sm text-gray-700"
                        title={student?.postcode || '------'}
                      >
                        {student?.postcode || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.city')}:
                      </h5>
                      <p
                        className="truncate text-sm text-gray-700"
                        title={student?.city || '------'}
                      >
                        {student?.city || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.country')}:
                      </h5>
                      <p
                        className="truncate text-sm text-gray-700"
                        title={student?.country || '------'}
                      >
                        {student?.country || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.language')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {student?.language || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.expirationNumber')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {student?.return_number || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.expirationDate')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {student?.expiration_date || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.examCenter')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {student?.test_center || '------' || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.tuv')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {student?.tuvs?.map((tuv) => tuv.name)}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {t('forms.labels.visualAid')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {student?.visual_aid ? t('yes') : t('no')}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-start">
                      <h5 className="h-fit w-[40%] pt-0.5 text-sm font-bold">
                        {t('forms.labels.additionalInfo1')}:
                      </h5>
                      <div className="flex flex-1 items-start gap-2">
                        {additionalInfo1 && additionalInfo1 !== '------' ? (
                          <>
                            <div
                              className="prose prose-sm line-clamp-2 max-w-none flex-1 break-words text-sm text-gray-700 [&_a]:text-primary [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-4 [&_p]:m-0 [&_ul]:list-disc [&_ul]:pl-4"
                              dangerouslySetInnerHTML={createSafeMarkup(
                                additionalInfo1
                              )}
                            />
                            {shouldShowPopover1 && (
                              <Popover
                                placement="left"
                                shadow="sm"
                                className="z-50"
                                content={() => (
                                  <div className="max-h-96 w-96 max-w-md overflow-y-auto p-4">
                                    <div
                                      className="prose prose-sm max-w-none break-words text-sm text-gray-700 [&_a]:text-primary [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-4 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-4"
                                      dangerouslySetInnerHTML={createSafeMarkup(
                                        additionalInfo1
                                      )}
                                    />
                                  </div>
                                )}
                              >
                                <button
                                  className="flex-shrink-0 text-gray-500 hover:text-primary"
                                  title={t('showMore')}
                                >
                                  <PiInfoBold className="h-4 w-4" />
                                </button>
                              </Popover>
                            )}
                          </>
                        ) : (
                          <p className="text-sm text-gray-700">------</p>
                        )}
                      </div>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-start">
                      <h5 className="h-fit w-[40%] pt-0.5 text-sm font-bold">
                        {t('forms.labels.additionalInfo2')}:
                      </h5>
                      <div className="flex flex-1 items-start gap-2">
                        {additionalInfo2 && additionalInfo2 !== '------' ? (
                          <>
                            <div
                              className="prose prose-sm line-clamp-2 max-w-none flex-1 break-words text-sm text-gray-700 [&_a]:text-primary [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-4 [&_p]:m-0 [&_ul]:list-disc [&_ul]:pl-4"
                              dangerouslySetInnerHTML={createSafeMarkup(
                                additionalInfo2
                              )}
                            />
                            {shouldShowPopover2 && (
                              <Popover
                                placement="left"
                                shadow="sm"
                                className="z-50"
                                content={() => (
                                  <div className="max-h-96 w-96 max-w-md overflow-y-auto p-4">
                                    <div
                                      className="prose prose-sm max-w-none break-words text-sm text-gray-700 [&_a]:text-primary [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-4 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-4"
                                      dangerouslySetInnerHTML={createSafeMarkup(
                                        additionalInfo2
                                      )}
                                    />
                                  </div>
                                )}
                              >
                                <button
                                  className="flex-shrink-0 text-gray-500 hover:text-primary"
                                  title={t('showMore')}
                                >
                                  <PiInfoBold className="h-4 w-4" />
                                </button>
                              </Popover>
                            )}
                          </>
                        ) : (
                          <p className="text-sm text-gray-700">------</p>
                        )}
                      </div>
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

export default PersonalInformation;
