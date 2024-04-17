import React from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import AppointmentsTable from './tables/appointment-table';
import { getColumns } from './tables/columns';
import { orderData } from '@/data/training-data';

const Appointment = () => {
  return (
    <div className="w-full rounded-lg bg-gray-100 dark:bg-gray-200 dark:text-gray-800">
      <Disclosure defaultOpen={false}>
        {({ open }) => (
          <>
            <Disclosure.Button className=" flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring  dark:bg-gray-300 dark:text-gray-800">
              <h2>Termine</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <Disclosure.Panel className=" rounded-lg px-5 py-7 text-sm text-gray-500 w-full">
                <AppointmentsTable
                  variant="classic"
                  title="Termin Liste"
                  data={orderData}
                  // @ts-ignore
                  getColumns={getColumns}
                />
            </Disclosure.Panel>
          </>
        )}
      </Disclosure>
    </div>
  );
};

export default Appointment;
