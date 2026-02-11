import React from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import type { TInstructor } from 'store/fs-manager/types';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDate } from '@/utils/format-date';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { Popover } from '@/components/ui/popover';
import { PiInfoBold } from 'react-icons/pi';
import { createSafeMarkup } from '@/utils/sanitize-html';

interface PersonalInformationProps {
  instructor: TInstructor | undefined;
}

const PersonalInformation: React.FC<PersonalInformationProps> = ({
  instructor,
}) => {
  const { t } = useCommonTranslation();
  const { isOpen, toggleDisclosure } = useDisclosureState('instructor-detail-view', 'personal-information', true);

  const additionalInfo = instructor?.additional_info || '';
  const shouldShowPopover = additionalInfo.length > 100;

  // Note: HTML sanitization is handled by createSafeMarkup from @/utils/sanitize-html

  return (
    <div className="w-full overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-50 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button onClick={toggleDisclosure} className=" flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring  dark:bg-gray-100 dark:text-gray-800">
              <h2>{t('personalInformation')}</h2>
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
                  <div className="relative flex flex-wrap justify-between gap-4 px-5 py-6">
                    {/* First Name */}
                    <div className="relative grid min-h-[40px] w-[32%] min-w-[350px] grid-cols-3 items-center">
                      <h5 className="h-fit text-sm font-bold">
                        {t('forms.labels.firstName')}:
                      </h5>
                      <p
                        className="col-span-2 truncate text-sm text-gray-700"
                        title={instructor?.first_name || '------'}
                      >
                        {instructor?.first_name || '------'}
                      </p>
                    </div>

                    {/* Middle Name */}
                    <div className="relative grid min-h-[40px] w-[32%] min-w-[350px] grid-cols-3 items-center">
                      <h5 className="h-fit text-sm font-bold">
                        {t('forms.labels.middleName')}:
                      </h5>
                      <p
                        className="col-span-2 truncate text-sm text-gray-700"
                        title={instructor?.middle_name || '------'}
                      >
                        {instructor?.middle_name || '------'}
                      </p>
                    </div>

                    {/* Last Name */}
                    <div className="relative grid min-h-[40px] w-[32%] min-w-[350px] grid-cols-3 items-center">
                      <h5 className="h-fit text-sm font-bold">
                        {t('forms.labels.lastName')}:
                      </h5>
                      <p
                        className="col-span-2 truncate text-sm text-gray-700"
                        title={instructor?.last_name || '------'}
                      >
                        {instructor?.last_name || '------'}
                      </p>
                    </div>

                    {/* Birthday */}
                    <div className="relative grid min-h-[40px] w-[32%] min-w-[350px] grid-cols-3 items-center">
                      <h5 className="h-fit text-sm font-bold">
                        {t('forms.labels.birthday')}:
                      </h5>
                      <p className="col-span-2 text-sm text-gray-700">
                        {formatDate(instructor?.birthday)}
                      </p>
                    </div>

                    {/* Email */}
                    <div className="relative grid min-h-[40px] w-[32%] min-w-[350px] grid-cols-3 items-center">
                      <h5 className="h-fit text-sm font-bold">
                        {t('forms.labels.email')}:
                      </h5>
                      <p className="col-span-2 break-words text-sm text-gray-700 hover:text-primary">
                        <a href={`mailto:${instructor?.email}`}>
                          {instructor?.email}
                        </a>
                      </p>
                    </div>

                    {/* Telephone */}
                    <div className="relative grid min-h-[40px] w-[32%] min-w-[350px] grid-cols-3 items-center">
                      <h5 className="h-fit text-sm font-bold">
                        {t('forms.labels.telephone')}:
                      </h5>
                      <p className="col-span-2 text-sm text-gray-700 hover:text-primary">
                        <a href={`tel:+${instructor?.telephone}`}>
                          +{instructor?.telephone}
                        </a>
                      </p>
                    </div>

                    {/* Address */}
                    <div className="relative grid min-h-[40px] w-[32%] min-w-[350px] grid-cols-3 items-start">
                      <h5 className="h-fit pt-0.5 text-sm font-bold">
                        {t('forms.labels.address')}:
                      </h5>
                      <p className="col-span-2 break-words text-sm text-gray-700">
                        {instructor?.address || '------'}
                      </p>
                    </div>

                    {/* Postal Code */}
                    <div className="relative grid min-h-[40px] w-[32%] min-w-[350px] grid-cols-3 items-center">
                      <h5 className="h-fit text-sm font-bold">
                        {t('forms.labels.postalCode')}:
                      </h5>
                      <p
                        className="col-span-2 truncate text-sm text-gray-700"
                        title={instructor?.postcode || '------'}
                      >
                        {instructor?.postcode || '------'}
                      </p>
                    </div>

                    {/* City */}
                    <div className="relative grid min-h-[40px] w-[32%] min-w-[350px] grid-cols-3 items-center">
                      <h5 className="h-fit text-sm font-bold">
                        {t('forms.labels.city')}:
                      </h5>
                      <p
                        className="col-span-2 truncate text-sm text-gray-700"
                        title={instructor?.city || '------'}
                      >
                        {instructor?.city || '------'}
                      </p>
                    </div>

                    {/* Country */}
                    <div className="relative grid min-h-[40px] w-[32%] min-w-[350px] grid-cols-3 items-center">
                      <h5 className="h-fit text-sm font-bold">
                        {t('forms.labels.country')}:
                      </h5>
                      <p
                        className="col-span-2 truncate text-sm text-gray-700"
                        title={instructor?.country || '------'}
                      >
                        {instructor?.country || '------'}
                      </p>
                    </div>

                    {/* Additional Info */}
                    <div className="relative grid min-h-[40px] w-[32%] min-w-[350px] grid-cols-3 items-start">
                      <h5 className="h-fit pt-0.5 text-sm font-bold">
                        {t('forms.labels.additionalInfo1')}:
                      </h5>
                      <div className="col-span-2 flex items-start gap-2">
                        {additionalInfo && additionalInfo !== '------' ? (
                          <>
                            <div
                              className="prose prose-sm line-clamp-2 max-w-none flex-1 break-words text-sm text-gray-700 [&_a]:text-primary [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-4 [&_p]:m-0 [&_ul]:list-disc [&_ul]:pl-4"
                              dangerouslySetInnerHTML={createSafeMarkup(
                                additionalInfo
                              )}
                            />
                            {shouldShowPopover && (
                              <Popover
                                placement="left"
                                shadow="sm"
                                className="z-50"
                                content={() => (
                                  <div className="max-h-96 w-96 max-w-md overflow-y-auto p-2">
                                    <div
                                      className="prose prose-sm max-w-none break-words text-sm text-gray-700 [&_a]:text-primary [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-4 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-4"
                                      dangerouslySetInnerHTML={createSafeMarkup(
                                        additionalInfo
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
