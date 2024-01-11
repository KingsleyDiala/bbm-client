import React from 'react';
import { Disclosure } from '@headlessui/react';
import { PiCaretUpBold } from 'react-icons/pi';

const Payments = () => {
  return (
    <div className="flex relative h-fit min-w-[350px] flex-col items-center gap-3 rounded-lg bg-gray-100  dark:bg-gray-200 dark:text-gray-800">
      <Disclosure defaultOpen={true}>
        {({ open }) => (
          <>
            <Disclosure.Button className=" flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring  dark:bg-gray-300 dark:text-gray-800">
              <h2>Payments</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } text-primary-100 h-5 w-5`}
              />
            </Disclosure.Button>
            <Disclosure.Panel className=" w-full rounded-lg px-5 py-2 pb-5 text-sm text-gray-500">
              <div className="relative flex w-full flex-col justify-center gap-3">
                <div className="flex w-full items-center justify-between">
                  <h3 className="text-sm font-bold">To Pay:</h3>
                  <h3 className="text-sm font-bold ">2.500 €</h3>
                </div>
                <div className="flex w-full items-center justify-between">
                  <h3 className="text-sm font-bold">Paid:</h3>
                  <h3 className="text-sm font-bold ">2.500 €</h3>
                </div>
                <div className="flex w-full items-center justify-between">
                  <h3 className="text-sm font-bold">Balance:</h3>
                  <h3 className="text-sm font-bold text-green dark:text-green">0.00 €</h3>
                </div>
              </div>
            </Disclosure.Panel>
          </>
        )}
      </Disclosure>
    </div>
  );
}

export default Payments