import React from 'react';
import { Disclosure } from '@headlessui/react';
import { PiCaretUpBold, PiWarningCircle } from 'react-icons/pi';
import type { TStudent } from 'store/fs-manager/types';
import { convertToDecimalPlaces } from '@/utils/convertToDecimalPlaces';
import { AnimatePresence, motion } from 'framer-motion';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useTranslations } from 'next-intl';
import { useCanBook } from '@/hooks/api/use-credit-transactions';

interface Props {
  student: TStudent | undefined;
  className?: string;
}

/**
 * Balance component displays the payment details and booking restriction status of a student.
 * It includes the total amount to be paid, the amount already paid, the balance,
 * and a warning banner if booking is restricted.
 * The component uses a Disclosure to show or hide the payment details.
 * The disclosure state is saved in localStorage to persist the open/close state across sessions.
 *
 * @param {Props} props - The props for the Balance component.
 * @param {Object} props.student - The student object containing payment details.
 * @param {string} props.className - Additional class names for styling the component.
 *
 * @returns {JSX.Element} The rendered Balance component.
 */
const Balance = ({ student, className }: Props): JSX.Element => {
  const disclosureName = 'balance';
  const localStorageKey = 'student-detail-view';
  const { t } = useCommonTranslation();
  const tCredit = useTranslations('creditTransactions');

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName,
    true
  );

  // Fetch booking eligibility status
  const { data: canBookData } = useCanBook(student?.id);

  // Use API balance if available, fallback to student.balance
  const currentBalance = student?.balance ?? 0;
  const isRestricted =
    canBookData?.canBook === false || student?.booking_restricted;
  const restrictionReason = canBookData?.reason || student?.restriction_reason;

  return (
    <div
      className={`${className} relative flex h-fit min-w-[350px] flex-col items-center gap-3 rounded-lg bg-gray-100 dark:bg-gray-50  dark:text-gray-800 xl:w-full`}
    >
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className=" flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring  dark:bg-gray-100 dark:text-gray-800"
            >
              <div className="flex items-center gap-2">
                <h2>{t('forms.labels.accountBalance')}</h2>
                {isRestricted && (
                  <span className="flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                    <PiWarningCircle className="h-3 w-3" />
                    {tCredit('booking.restricted')}
                  </span>
                )}
              </div>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key={'payments-info'}
                  initial={{ opacity: 0, height: 1 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.1 }}
                  className="h-fit w-full"
                >
                  <div className=" w-full rounded-lg px-5 py-2 pb-5 text-sm text-gray-500">
                    {/* Booking Restriction Warning */}
                    {isRestricted && (
                      <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3">
                        <div className="flex items-start gap-2">
                          <PiWarningCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600" />
                          <div>
                            <p className="font-medium text-red-800">
                              {tCredit('booking.restrictedTitle')}
                            </p>
                            <p className="mt-1 text-sm text-red-700">
                              {restrictionReason ||
                                tCredit('booking.restrictedDescription')}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="relative flex w-full flex-col justify-center gap-3">
                      <div className="flex w-full items-center justify-between">
                        <h3 className="text-sm font-bold">
                          {t('forms.labels.toPay')}:
                        </h3>
                        <h3
                          className={`text-sm font-bold ${
                            student?.to_pay &&
                            parseFloat(student?.to_pay.toString()) > 0
                              ? 'text-green dark:text-green'
                              : student?.to_pay &&
                                parseFloat(student?.to_pay.toString()) === 0
                              ? 'text-gray-700'
                              : 'text-red dark:text-red'
                          }`}
                        >
                          {student?.to_pay &&
                            convertToDecimalPlaces(student?.to_pay)}{' '}
                          €
                        </h3>
                      </div>
                      <div className="flex w-full items-center justify-between">
                        <h3 className="text-sm font-bold">
                          {t('forms.labels.paid')}:
                        </h3>
                        <h3 className="text-sm font-bold ">
                          {student?.total &&
                            convertToDecimalPlaces(student?.total)}{' '}
                          €
                        </h3>
                      </div>
                      <div className="flex w-full items-center justify-between">
                        <h3 className="text-sm font-bold">
                          {tCredit('balance.currentBalance')}:
                        </h3>
                        <h3
                          className={`text-sm font-bold ${
                            parseFloat(currentBalance.toString()) > 0
                              ? 'text-green dark:text-green'
                              : parseFloat(currentBalance.toString()) === 0
                              ? 'text-gray-700'
                              : 'text-red dark:text-red'
                          }`}
                        >
                          {convertToDecimalPlaces(currentBalance)} €
                        </h3>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </Disclosure>
    </div>
  );
};

export default Balance;
