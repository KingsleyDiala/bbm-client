import React from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import { getColumns } from './tables/columns';
import { AnimatePresence, motion } from 'framer-motion';
import { TStudent } from 'store/fs-manager/types';
import dynamic from 'next/dynamic';
import { useMedia } from '@/hooks/use-media';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useDisclosureState } from '@/hooks/use-disclosure-state';

// Dynamically import StudentsTable for performance
const StudentsTable = dynamic(() => import('./tables/student-table'), {
  ssr: false,
});

interface IStudents {
  students: TStudent[];
  instructorId?: string;
  onRefresh?: () => void;
}
const Students: React.FC<IStudents> = (props) => {
  const isMedium = useMedia('(max-width: 1200px)', false);
  const { t } = useCommonTranslation();
  const { isOpen, toggleDisclosure } = useDisclosureState('instructor-detail-view', 'students', true);

  // Memoize columns to avoid unnecessary recalculations
  const columns = React.useMemo(() => getColumns, []);

  return (
    <div className="w-full rounded-lg bg-gray-100 dark:bg-gray-50 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button onClick={toggleDisclosure} className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring dark:bg-gray-100 dark:text-gray-800">
              <h2>{t('entities.students')}</h2>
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
                  animate={{ opacity: 1, height: 450 }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <Disclosure.Panel
                    className=" relative w-full rounded-lg px-5 py-4 text-sm text-gray-500"
                    static
                  >
                    <StudentsTable
                      // @ts-ignore
                      getColumns={columns}
                      variant="classic"
                      data={props.students}
                      instructorId={props.instructorId}
                      onRefresh={props.onRefresh}
                      scroll={{ x: isMedium ? 1000 : 360 }}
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
};

export default Students;
