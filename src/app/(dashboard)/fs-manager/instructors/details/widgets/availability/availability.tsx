import React from 'react';
import { Disclosure } from '@headlessui/react';
import { PiCaretUpBold } from 'react-icons/pi';
import type { TAvailability } from 'store/fs-manager/types';
import { AnimatePresence, motion } from 'framer-motion';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import AvailabilityTable from './tables/availability-table';
import { getColumns } from './tables/columns';
import { useCommonTranslation } from '@/hooks/use-translation';

interface Props {
  availability: TAvailability[];
  className?: string;
}

/**
 * Payments component displays the payment details of a student.
 * It includes the total amount to be paid, the amount already paid, and the balance.
 * The component uses a Disclosure to show or hide the payment details.
 * The disclosure state is saved in localStorage to persist the open/close state across sessions.
 *
 * @param {Props} props - The props for the Payments component.
 * @param {Object} props.student - The student object containing payment details.
 * @param {string} props.className - Additional class names for styling the component.
 *
 * @returns {JSX.Element} The rendered Payments component.
 */
const Availability = (props: Props): JSX.Element => {
  const disclosureName = 'availability';
  const localStorageKey = 'instructor-detail-view';
  const { t } = useCommonTranslation();

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName,
    true
  );

  return (
    <div
      className={`${props.className} relative flex h-fit min-w-[350px] flex-col items-center gap-3 rounded-lg bg-gray-100 dark:bg-gray-50  dark:text-gray-800 xl:w-full`}
    >
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className=" flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring  dark:bg-gray-100 dark:text-gray-800"
            >
              <h2>{t('forms.buttons.availability')}</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key={'availability'}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 420 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.1 }}
                  className="flex w-full flex-col items-center justify-center overflow-hidden px-3 py-2 pb-7"
                >
                  <Disclosure.Panel static className="">
                    <AvailabilityTable
                      variant="classic"
                      title={t('forms.buttons.availability')}
                      data={props.availability}
                      // @ts-ignore
                      getColumns={getColumns}
                      scroll={{ x: 0, y: 350 }}
                      sticky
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

export default Availability;
