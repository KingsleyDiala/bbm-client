import React from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import AppointmentsTable from './tables/appointment-table';
import { getColumns } from './tables/columns';
import { AnimatePresence, motion } from 'framer-motion';
import { TTrainingAppointment } from 'store/fs-manager/types';
import { useMedia } from '@/hooks/use-media';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useDisclosureState } from '@/hooks/use-disclosure-state';

interface IAppointment {
  appointments: TTrainingAppointment[];
}
const Appointment: React.FC<IAppointment> = (props) => {
  const isMedium = useMedia('(max-width: 1200px)', false);
  const { t } = useCommonTranslation();
  const { isOpen, toggleDisclosure } = useDisclosureState('instructor-detail-view', 'appointments', true);
  return (
    <div className="w-full rounded-lg bg-gray-100 transition-all duration-200 ease-in-out dark:bg-gray-50 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button onClick={toggleDisclosure} className=" flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring  dark:bg-gray-100 dark:text-gray-800">
              <h2>{t('forms.labels.appointments')}</h2>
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
                  animate={{ opacity: 1, height: 500 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                >
                  <Disclosure.Panel
                    className=" w-full rounded-lg px-5 py-5 text-sm text-gray-500 "
                    static
                  >
                    <AppointmentsTable
                      variant="classic"
                      title={t('forms.labels.appointments')}
                      data={props.appointments}
                      // @ts-ignore
                      getColumns={getColumns}
                      scroll={{ x: isMedium ? 1000 : 0, y: 400 }}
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

export default Appointment;
