import React from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import PaymentTable from './tables/payments-table';
import { AnimatePresence, motion } from 'framer-motion';
import { TStudent } from 'store/fs-manager/types';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import useTrainingCourseStore from 'store/fs-manager/kursplanner';
import { useTranslations } from 'next-intl';
import { useCommonTranslation } from '@/hooks/use-translation';

const Payments: React.FC<{ student?: TStudent }> = (props) => {
  const coursesStore = useTrainingCourseStore();
  const t = useTranslations('dashboard');
  const { t: commonT } = useCommonTranslation();

  const disclosureName = 'payment';
  const localStorageKey = 'student-detail-view';

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName,
    false
  );

  const transactions = React.useMemo(() => {
    const transactions = props.student?.credit_transactions
      ? props.student.credit_transactions
      : [];

    return transactions;
  }, [props.student, coursesStore.courses]);

  return (
    <div className="w-full rounded-lg bg-gray-100 transition-all duration-200 ease-in-out dark:bg-gray-30 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className=" flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring  dark:bg-gray-100 dark:text-gray-800"
            >
              <h2>{commonT('forms.labels.payments')}</h2>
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
                  animate={{ opacity: 1, height: 498 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                >
                  <Disclosure.Panel
                    className=" w-full rounded-lg px-5 py-7 text-sm text-gray-500"
                    static
                  >
                    <PaymentTable
                      variant="classic"
                      title={t('studentWidgets.payments.listTitle')}
                      data={transactions}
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

export default Payments;
