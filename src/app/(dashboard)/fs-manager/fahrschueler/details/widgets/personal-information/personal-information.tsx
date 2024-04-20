import React from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import type { StudentType } from 'store/fs-manager/types';
import { motion, AnimatePresence } from 'framer-motion';

interface PersonalInformationProps {
  student: StudentType | undefined;
}

const PersonalInformation: React.FC<PersonalInformationProps> = ({
  student,
}) => {
  return (
    <div className="w-full overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-200 dark:text-gray-800">
      <Disclosure defaultOpen={true}>
        {({ open }) => (
          <>
            <Disclosure.Button className=" flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring  dark:bg-gray-300 dark:text-gray-800">
              <h2>Persönliche Informationen</h2>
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
                          Vorname:
                        </h5>
                        <p className="text-sm text-gray-700">
                          {student?.first_name || '------'}
                        </p>
                      </div>
                      <div className="relative flex w-[30%] min-w-[350px] items-center">
                        <h5 className="h-fit w-[40%] text-sm font-bold">
                          Mittlerer Name:
                        </h5>
                        <p className="text-sm text-gray-700">
                          {student?.middle_name || '------'}
                        </p>
                      </div>
                      <div className="relative flex w-[30%] min-w-[350px] items-center">
                        <h5 className="h-fit w-[40%] text-sm font-bold">
                          Nachname:
                        </h5>
                        <p className="text-sm text-gray-700">
                          {student?.last_name || '------'}
                        </p>
                      </div>
                      <div className="relative flex w-[30%] min-w-[350px] items-center">
                        <h5 className="h-fit w-[40%] text-sm font-bold">
                          Geburtstag:
                        </h5>
                        <p className="text-sm text-gray-700">
                          {new Date(
                            student?.birthday as string
                          ).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="relative flex w-[30%] min-w-[350px] items-center">
                        <h5 className="h-fit w-[40%] text-sm font-bold">
                          Geburtsort:
                        </h5>
                        <p className="text-sm text-gray-700">
                          {student?.place_of_birth || '------'}
                        </p>
                      </div>
                      <div className="relative flex w-[30%] min-w-[350px] items-center">
                        <h5 className="h-fit w-[40%] text-sm font-bold">
                          E-Mail:
                        </h5>
                        <p className="text-sm text-gray-700">
                          <a href="mailto:diala@gmail.com">{student?.email}</a>
                        </p>
                      </div>
                      <div className="relative flex w-[30%] min-w-[350px] items-center">
                        <h5 className="h-fit w-[40%] text-sm font-bold">
                          Telefon:
                        </h5>
                        <p className="text-sm text-gray-700">
                          <a href="tel:1234567890">+{student?.telephone}</a>
                        </p>
                      </div>
                      <div className="relative flex w-[30%] min-w-[350px] items-center">
                        <h5 className="h-fit w-[40%] text-sm font-bold">
                          Anmeldedatum:
                        </h5>
                        <p className="text-sm text-gray-700">
                          {new Date(
                            student?.registered_at as string
                          ).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="relative flex w-[30%] min-w-[350px] items-center">
                        <h5 className="h-fit w-[40%] text-sm font-bold">
                          {' '}
                          Adresse:
                        </h5>
                        <p className="text-sm text-gray-700">
                          {student?.address || '------'}
                        </p>
                      </div>
                      <div className="relative flex w-[30%] min-w-[350px] items-center">
                        <h5 className="h-fit w-[40%] text-sm font-bold">
                          Postleitzahl:
                        </h5>
                        <p className="text-sm text-gray-700">
                          {student?.postcode || '------'}
                        </p>
                      </div>
                      <div className="relative flex w-[30%] min-w-[350px] items-center">
                        <h5 className="h-fit w-[40%] text-sm font-bold">
                          {' '}
                          Stadt:
                        </h5>
                        <p className="text-sm text-gray-700">
                          {student?.city || '------'}
                        </p>
                      </div>
                      <div className="relative flex w-[30%] min-w-[350px] items-center">
                        <h5 className="h-fit w-[40%] text-sm font-bold">
                          {' '}
                          Land:
                        </h5>
                        <p className="text-sm text-gray-700">
                          {student?.country || '------'}
                        </p>
                      </div>
                      <div className="relative flex w-[30%] min-w-[350px] items-center">
                        <h5 className="h-fit w-[40%] text-sm font-bold">
                          {' '}
                          Sprache:
                        </h5>
                        <p className="text-sm text-gray-700">
                          {student?.language || '------'}
                        </p>
                      </div>
                      <div className="relative flex w-[30%] min-w-[350px] items-center">
                        <h5 className="h-fit w-[40%] text-sm font-bold">
                          Ablauf Nr:
                        </h5>
                        <p className="text-sm text-gray-700">
                          {student?.return_number || '------'}
                        </p>
                      </div>
                      <div className="relative flex w-[30%] min-w-[350px] items-center">
                        <h5 className="h-fit w-[40%] text-sm font-bold">
                          Ablaufdatum:
                        </h5>
                        <p className="text-sm text-gray-700">
                          {student?.expiration_date || '------'}
                        </p>
                      </div>
                      <div className="relative flex w-[30%] min-w-[350px] items-center">
                        <h5 className="h-fit w-[40%] text-sm font-bold">
                          Prüfungszentrum:
                        </h5>
                        <p className="text-sm text-gray-700">
                          {student?.test_center || '------' || '------'}
                        </p>
                      </div>
                      <div className="relative flex w-[30%] min-w-[350px] items-center">
                        <h5 className="h-fit w-[40%] text-sm font-bold">
                          TÜV:
                        </h5>
                        <p className="text-sm text-gray-700">
                          {student?.tuvs?.map((tuv) => tuv.name)}
                        </p>
                      </div>
                      <div className="relative flex w-[30%] min-w-[350px] items-center">
                        <h5 className="h-fit w-[40%] text-sm font-bold">
                          Sehhilfe:
                        </h5>
                        <p className="text-sm text-gray-700">
                          {student?.visual_aid ? 'Ja' : 'Nein'}
                        </p>
                      </div>
                      <div className="relative flex w-[30%] min-w-[350px] items-center">
                        <h5 className="h-fit w-[40%] text-sm font-bold">
                          Info 1:
                        </h5>
                        <p className="text-sm text-gray-700">
                          {student?.extra_personal_info || '------'}
                        </p>
                      </div>
                      <div className="relative flex w-[30%] min-w-[350px] items-center">
                        <h5 className="h-fit w-[40%] text-sm font-bold">
                          Info 2:
                        </h5>
                        <p className="text-sm text-gray-700">
                          {student?.extra_training_info || '------'}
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
