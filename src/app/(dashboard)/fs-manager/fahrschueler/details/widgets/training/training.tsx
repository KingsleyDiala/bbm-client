import React, { useState } from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import { Tab } from '@headlessui/react';
import TrainingsTable from './tables/training-table';
import { getColumns } from './tables/columns';
import { AnimatePresence, motion } from 'framer-motion';
import { useDisclosureState } from '@/hooks/use-disclosure-state';

function classNames(...classes: any) {
  return classes.filter(Boolean).join(' ');
}

const Training: React.FC = () => {
  let [categories] = useState({
    A: 'Klasse A',
    B: 'Klasse B',
    C: 'Klasse C',
    D: 'Klasse D',
  });

  const trainingData = [
    {
      id: 1,
      type: 'Überlandfahrten',
      mandatory: 4,
      completed: 4,
      status: 'abgeschlossen',
    },
    {
      id: 2,
      type: 'Autobahnfahrten',
      mandatory: 4,
      completed: 0,
      status: 'unvollständig',
    },
    {
      id: 3,
      type: 'Nachtfahrten',
      mandatory: 3,
      completed: 0,
      status: 'unvollständig',
    },
    {
      id: 4,
      type: 'Übungsfahrten',
      mandatory: 0,
      completed: 11,
      status: 'abgeschlossen',
    },
    {
      id: 5,
      type: 'Schalterstunden',
      mandatory: 10,
      completed: 4,
      status: 'unvollständig',
    },
    {
      id: 6,
      type: 'TestFahrt',
      mandatory: 0,
      completed: 3,
      status: 'unvollständig',
    },
    {
      id: 7,
      type: 'Sonstige',
      mandatory: 12,
      completed: 10,
      status: 'abgeschlossen',
    },
    {
      id: 8,
      type: 'Theorie',
      mandatory: 12,
      completed: 10,
      status: 'abgeschlossen',
    },
  ];

  const disclosureName = 'training';
  const localStorageKey = 'student-detail-view';

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName,
    true
  );
  return (
    <div className="w-full rounded-lg bg-gray-100 dark:bg-gray-200 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className=" flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring  dark:bg-gray-300 dark:text-gray-800"
            >
              <h2>Ausbildung</h2>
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
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 562 }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <Disclosure.Panel
                    className=" relative w-full rounded-lg px-5 py-7 text-sm text-gray-500"
                    static
                  >
                    <Tab.Group defaultIndex={1}>
                      <Tab.List className="flex space-x-1 rounded-lg bg-gray-300 p-1">
                        {Object.values(categories).map((category) => (
                          <Tab
                            key={category}
                            className={({ selected }) =>
                              classNames(
                                'w-full rounded-md py-2.5 text-sm font-medium leading-5 hover:!text-gray-900',
                                selected
                                  ? 'rounded-md bg-primary text-gray-100 shadow hover:!text-gray-100 dark:text-gray-900 dark:hover:!text-gray-900'
                                  : 'hover: text-gray-900 hover:bg-white/[0.40] hover:text-primary dark:hover:bg-white/[0.12] dark:hover:text-white'
                              )
                            }
                          >
                            {category}
                          </Tab>
                        ))}
                      </Tab.List>
                      <Tab.Panels className="mt-2 w-full">
                        <Tab.Panel>
                          {({ selected }) => (
                            <>
                              {selected && (
                                <motion.div
                                  key={'klasse-a'}
                                  initial={{ opacity: 0, translateX: -100 }}
                                  animate={{ opacity: 1, translateX: 0 }}
                                  exit={{ opacity: 0, translateX: -100 }}
                                >
                                  <TrainingsTable
                                    variant="classic"
                                    title="Classic Table"
                                    data={[]}
                                    // @ts-ignore
                                    getColumns={getColumns}
                                  />
                                </motion.div>
                              )}
                            </>
                          )}
                        </Tab.Panel>
                        <Tab.Panel>
                          {({ selected }) => (
                            <>
                              {selected && (
                                <motion.div
                                  key={'klasse-b'}
                                  initial={{ opacity: 0, translateX: -100 }}
                                  animate={{ opacity: 1, translateX: 0 }}
                                  exit={{ opacity: 0, translateX: -100 }}
                                >
                                  <TrainingsTable
                                    variant="classic"
                                    title="Classic Table"
                                    data={trainingData}
                                    // @ts-ignore
                                    getColumns={getColumns}
                                  />
                                </motion.div>
                              )}
                            </>
                          )}
                        </Tab.Panel>
                        <Tab.Panel>
                          {({ selected }) => (
                            <>
                              {selected && (
                                <motion.div
                                  key={'klasse-c'}
                                  initial={{ opacity: 0, translateX: -100 }}
                                  animate={{ opacity: 1, translateX: 0 }}
                                  exit={{ opacity: 0, translateX: -100 }}
                                >
                                  <TrainingsTable
                                    variant="classic"
                                    title="Classic Table"
                                    data={[]}
                                    // @ts-ignore
                                    getColumns={getColumns}
                                  />
                                </motion.div>
                              )}
                            </>
                          )}
                        </Tab.Panel>
                        <Tab.Panel>
                          {({ selected }) => (
                            <>
                              {selected && (
                                <motion.div
                                  key={'klasse-d'}
                                  initial={{ opacity: 0, translateX: -100 }}
                                  animate={{ opacity: 1, translateX: 0 }}
                                  exit={{ opacity: 0, translateX: -100 }}
                                >
                                  <TrainingsTable
                                    variant="classic"
                                    title="Classic Table"
                                    data={[]}
                                    // @ts-ignore
                                    getColumns={getColumns}
                                  />
                                </motion.div>
                              )}
                            </>
                          )}
                        </Tab.Panel>
                      </Tab.Panels>
                    </Tab.Group>
                  </Disclosure.Panel>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </Disclosure>
    </div>
  );
};

export default Training;
