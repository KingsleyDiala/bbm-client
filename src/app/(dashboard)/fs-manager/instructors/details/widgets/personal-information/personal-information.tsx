import React from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import type { TInstructor } from 'store/fs-manager/types';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDate } from '@/utils/format-date';
import { useCommonTranslation, useFormsTranslation } from '@/hooks/use-translation';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { translateGender } from '@/utils/translate-gender';

interface PersonalInformationProps {
  instructor: TInstructor | undefined;
}

const PersonalInformation: React.FC<PersonalInformationProps> = ({
  instructor,
}) => {
  const { t } = useCommonTranslation();
  const { t: tForms } = useFormsTranslation();
  const { isOpen, toggleDisclosure } = useDisclosureState('instructor-detail-view', 'personal-information', true);

  return (
    <div className="w-full overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-50 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button onClick={toggleDisclosure} className=" flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring dark:bg-gray-100 dark:text-gray-800">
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

                    {/* Salutation */}
                    <div className="relative grid min-h-[40px] w-[32%] min-w-[350px] grid-cols-3 items-center">
                      <h5 className="h-fit text-sm font-bold">
                        {t('forms.labels.salutation')}:
                      </h5>
                      <p className="col-span-2 truncate text-sm text-gray-700">
                        {instructor?.salutation || '------'}
                      </p>
                    </div>

                    {/* Gender */}
                    <div className="relative grid min-h-[40px] w-[32%] min-w-[350px] grid-cols-3 items-center">
                      <h5 className="h-fit text-sm font-bold">
                        {t('forms.labels.gender')}:
                      </h5>
                      <p className="col-span-2 truncate text-sm text-gray-700">
                        {translateGender(instructor?.gender, t)}
                      </p>
                    </div>

                    {/* Languages */}
                    <div className="relative grid min-h-[40px] w-[32%] min-w-[350px] grid-cols-3 items-center">
                      <h5 className="h-fit text-sm font-bold">
                        {t('forms.labels.language')}:
                      </h5>
                      <p className="col-span-2 text-sm text-gray-700">
                        {instructor?.languages?.length
                          ? instructor.languages
                              .map((code: string) =>
                                tForms(`studentRegistration.options.language.${code}` as any)
                              )
                              .join(', ')
                          : '------'}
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

export default PersonalInformation;
