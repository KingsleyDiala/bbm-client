import React from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import type { TInstructor } from 'store/fs-manager/types';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDate } from '@/utils/format-date';

interface PersonalInformationProps {
  instructor: TInstructor | undefined;
}

const PersonalInformation: React.FC<PersonalInformationProps> = ({
  instructor,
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
                        {instructor?.first_name || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        Andere Namen:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {instructor?.middle_name || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        Nachname:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {instructor?.last_name || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        Geburtstag:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {formatDate(instructor?.birthday)}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        E-Mail:
                      </h5>
                      <p className="text-sm text-gray-700 hover:text-primary">
                        <a href={`mailto:${instructor?.email}`}>
                          {instructor?.email}
                        </a>
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        Telefon:
                      </h5>
                      <p className="text-sm text-gray-700 hover:text-primary">
                        <a href={`tel:+${instructor?.telephone}`}>
                          +{instructor?.telephone}
                        </a>
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        Adresse:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {instructor?.address || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        Postleitzahl:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {instructor?.postcode || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        Stadt:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {instructor?.city || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">Land:</h5>
                      <p className="text-sm text-gray-700">
                        {instructor?.country || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        Info 1:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {instructor?.additional_info || '------'}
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
