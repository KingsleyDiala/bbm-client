import React from 'react';
import { Disclosure } from '@headlessui/react';
import { PiCaretUpBold } from 'react-icons/pi';
import ExamsTable from './tables/exam-table';
import { getColumns } from './tables/columns';
import { AnimatePresence, motion } from 'framer-motion';
import { TrainingTestAppointmentTypes, TStudent } from 'store/fs-manager/types';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { useTranslations } from 'next-intl';
import { useCommonTranslation } from '@/hooks/use-translation';

const Exams: React.FC<{ student?: TStudent }> = (props) => {
  const student = props.student;
  const t = useTranslations('dashboard');
  const { t: commonT } = useCommonTranslation();
  const tests = React.useMemo(() => {
    return student?.appointments?.filter(
      (x) =>
        (x.type as string) === TrainingTestAppointmentTypes.Practical ||
        (x.type as string) === TrainingTestAppointmentTypes.Theory
    );
  }, [student]);
  const disclosureName = 'exams';
  const localStorageKey = 'student-detail-view';

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName
  );

  return (
    <div className="w-full rounded-lg bg-gray-100 transition-all duration-200 ease-in-out dark:bg-gray-50 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className=" flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring  dark:bg-gray-200 dark:text-gray-800"
            >
              <h2>{commonT('forms.labels.exams')}</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key={'exam-table'}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 416 }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <Disclosure.Panel
                    className="rounded-lg px-5 py-7 text-sm text-gray-500"
                    static
                  >
                    <ExamsTable
                      variant="classic"
                      title={t('studentWidgets.exams.listTitle')}
                      data={tests ?? []}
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
};

export default Exams;
