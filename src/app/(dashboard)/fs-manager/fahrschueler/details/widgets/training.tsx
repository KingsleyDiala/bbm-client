import React, { useState } from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import { Tab } from '@headlessui/react';
import TrainingsTable from './tables/training-table';
import { orderData } from '@/data/order-data';
import { getColumns } from './tables/columns';

function classNames(...classes: any) {
  return classes.filter(Boolean).join(' ');
}

const Training = () => {
  let [categories] = useState({
    'A': 'Klasse A',
    'B': 'Klasse B',
    'C': 'Klasse C',
    'D': 'Klasse D',
  });
  return (
    <div className="w-full rounded-lg bg-gray-100 dark:bg-gray-200 dark:text-gray-800">
      <Disclosure defaultOpen={true}>
        {({ open }) => (
          <>
            <Disclosure.Button className=" flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring  dark:bg-gray-300 dark:text-gray-800">
              <h2>Training</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } text-primary-100 h-5 w-5`}
              />
            </Disclosure.Button>
            <Disclosure.Panel className=" relative w-full rounded-lg px-5 py-7 text-sm text-gray-500">
              <Tab.Group>
                <Tab.List className="flex space-x-1 rounded-lg bg-gray-300 p-1">
                  {Object.values(categories).map((category) => (
                    <Tab
                      key={category}
                      className={({ selected }) =>
                        classNames(
                          'w-full rounded-md py-2.5 text-sm font-medium leading-5 hover:text-gray-100',
                          '',
                          selected
                            ? 'rounded-md bg-gray-900 text-gray-100 dark:tex-primary shadow'
                            : 'text-gray-900 hover: hover:bg-white/[0.40] dark:hover:bg-white/[0.12] hover:text-primary dark:hover:text-white'
                        )
                      }
                    >
                      {category}
                    </Tab>
                  ))}
                </Tab.List>
                <Tab.Panels className="mt-2 w-max">
                  <Tab.Panel>
                    <TrainingsTable
                      variant="classic"
                      title="Classic Table"
                      data={orderData}
                      // @ts-ignore
                      getColumns={getColumns}
                    />
                  </Tab.Panel>
                  <Tab.Panel>Pannel 2 </Tab.Panel>
                  <Tab.Panel>Pannel 3 </Tab.Panel>
                  <Tab.Panel>Pannel 4 </Tab.Panel>
                </Tab.Panels>
              </Tab.Group>
            </Disclosure.Panel>
          </>
        )}
      </Disclosure>
    </div>
  );
};

export default Training;
