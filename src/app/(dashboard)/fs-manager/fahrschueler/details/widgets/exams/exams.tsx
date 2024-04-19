import React from 'react';
import { Disclosure } from '@headlessui/react';
import { PiCaretUpBold } from 'react-icons/pi';
import ExamsTable from './tables/exam-table';
import { getColumns } from './tables/columns';
import { AnimatePresence, motion } from 'framer-motion';

const examsData = [
  {
    id: '1',
    date: '2021-05-01',
    time: '2023-08-06T00:01:51.735Z',
    type: 'Theorie',
    status: 'Bestanden',
    class: 'B',
  },
  {
    id: '2',
    date: '2023-04-05',
    time: '2023-08-06T00:01:51.735Z',
    type: 'Praxis',
    status: 'Ausstehend',
    class: 'C',
  },
  {
    id: '3',
    date: '2023-04-05',
    time: '2023-08-06T00:01:51.735Z',
    type: 'Praxis',
    status: 'Nicht bestanden',
    class: 'A',
  },
  {
    id: '4',
    date: '2023-04-05',
    time: '2023-08-06T00:01:51.735Z',
    type: 'Praxis',
    status: 'Ausstehend',
    class: 'B',
  },
  {
    id: '5',
    date: '2023-04-05',
    time: '2023-08-06T00:01:51.735Z',
    type: 'Praxis',
    status: 'Nicht bestanden',
    class: 'B',
  },
  { 
    id: '6',
    date: '2023-04-05',
    time: '2023-08-06T00:01:51.735Z',
    type: 'Praxis',
    status: 'Ausstehend',
    class: 'C',
  },
];

const Exams: React.FC = () => {
  return (
    <div className="w-full rounded-lg bg-gray-100 transition-all duration-200 ease-in-out dark:bg-gray-200 dark:text-gray-800">
      <Disclosure defaultOpen={true}>
        {({ open }) => (
          <>
            <Disclosure.Button className=" flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring  dark:bg-gray-300 dark:text-gray-800">
              <h2>Prüfungen</h2>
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
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <Disclosure.Panel
                    className="rounded-lg px-5 py-7 text-sm text-gray-500"
                    static
                  >
                    <ExamsTable
                      variant="classic"
                      title="Prüfungsliste"
                      data={examsData}
                      // @ts-ignore
                      getColumns={getColumns}
                    />
                  </Disclosure.Panel>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </Disclosure>
    </div>
  );
}

export default Exams;