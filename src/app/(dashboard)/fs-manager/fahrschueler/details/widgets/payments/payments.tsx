import React from 'react';
import { Disclosure } from '@headlessui/react';
import { PiCaretUpBold } from 'react-icons/pi';
import type { TStudent } from 'store/fs-manager/types';
import { convertToDecimalPlaces } from '@/utils/convertToDecimalPlaces';
import { AnimatePresence, motion } from 'framer-motion';

interface Props {
  student: TStudent | undefined;
  className?: string;
}

const Payments = ({ student, className }: Props) => {
  return (
    <div
      className={`${className} relative flex h-fit min-w-[350px] flex-col items-center gap-3 rounded-lg bg-gray-100 dark:bg-gray-200  dark:text-gray-800 xl:w-full`}
    >
      <Disclosure defaultOpen={true}>
        {({ open }) => (
          <>
            <Disclosure.Button className=" flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring  dark:bg-gray-300 dark:text-gray-800">
              <h2>Zahlungen</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key={'payments-info'}
                  initial={{ opacity: 0, height: 1 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.1 }}
                  className="h-fit w-full"
                >
                  <div className=" w-full rounded-lg px-5 py-2 pb-5 text-sm text-gray-500">
                    <div className="relative flex w-full flex-col justify-center gap-3">
                      <div className="flex w-full items-center justify-between">
                        <h3 className="text-sm font-bold">Zu Zahlen:</h3>
                        <h3 className="text-sm font-bold ">
                          {student?.total &&
                            convertToDecimalPlaces(student?.total)}{' '}
                          €
                        </h3>
                      </div>
                      <div className="flex w-full items-center justify-between">
                        <h3 className="text-sm font-bold">Bezahlt:</h3>
                        <h3 className="text-sm font-bold ">
                          {student?.paid &&
                            convertToDecimalPlaces(student?.paid)}{' '}
                          €
                        </h3>
                      </div>
                      <div className="flex w-full items-center justify-between">
                        <h3 className="text-sm font-bold">Saldo:</h3>
                        <h3
                          className={`text-sm font-bold ${
                            student?.balance &&
                            parseFloat(student?.balance.toString()) > 0
                              ? 'text-green dark:text-green'
                              : student?.balance &&
                                parseFloat(student?.balance.toString()) === 0
                              ? 'text-gray-700'
                              : 'text-red dark:text-red'
                          }`}
                        >
                          {student?.balance &&
                            convertToDecimalPlaces(student?.balance)}{' '}
                          €
                        </h3>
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

export default Payments;
