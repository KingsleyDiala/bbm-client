import React from 'react';
import { Disclosure } from '@headlessui/react';
import { PiCaretUpBold } from 'react-icons/pi';
import { convertToDecimalPlaces } from '@/utils/convertToDecimalPlaces';
import { AnimatePresence, motion } from 'framer-motion';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import { useCommonTranslation } from '@/hooks/use-translation';

interface Props {
  benefactor: TBenefactor | undefined;
  className?: string;
}

/**
 * Payments component displays the payment details of a benefactor.
 * It includes the total amount to be paid, the amount already paid, and the balance.
 * The component uses a Disclosure to show or hide the payment details.
 * The disclosure state is saved in localStorage to persist the open/close state across sessions.
 *
 * @param {Props} props - The props for the Payments component.
 * @param {Object} props.benefactor - The benefactor object containing payment details.
 * @param {string} props.className - Additional class names for styling the component.
 *
 * @returns {JSX.Element} The rendered Payments component.
 */
const Balance = ({ benefactor, className }: Props): JSX.Element => {
  const { t } = useCommonTranslation();
  const disclosureName = 'balance';
  const localStorageKey = 'benefactor-detail-view';

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName,
    true
  );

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
              <h2>{t('forms.labels.accountBalance')}</h2>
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
                    <div className="relative flex w-full flex-col justify-center gap-3">
                      <div className="flex w-full items-center justify-between">
                        <h3 className="text-sm font-bold">
                          {t('forms.labels.toPay')}:
                        </h3>
                        <h3
                          className={`text-sm font-bold ${
                            benefactor?.to_pay &&
                            parseFloat(benefactor?.to_pay.toString()) > 0
                              ? 'text-green dark:text-green'
                              : benefactor?.to_pay &&
                                parseFloat(benefactor?.to_pay.toString()) === 0
                              ? 'text-gray-700'
                              : 'text-red dark:text-red'
                          }`}
                        >
                          {benefactor?.to_pay &&
                            convertToDecimalPlaces(benefactor?.to_pay)}{' '}
                          €
                        </h3>
                      </div>
                      <div className="flex w-full items-center justify-between">
                        <h3 className="text-sm font-bold">
                          {t('forms.labels.paid')}:
                        </h3>
                        <h3 className="text-sm font-bold ">
                          {benefactor?.paid !== undefined &&
                            convertToDecimalPlaces(benefactor?.paid)}{' '}
                          €
                        </h3>
                      </div>
                      <div className="flex w-full items-center justify-between">
                        <h3 className="text-sm font-bold">
                          {t('forms.labels.balanceAmount')}:
                        </h3>
                        <h3
                          className={`text-sm font-bold ${
                            benefactor?.balance &&
                            parseFloat(benefactor?.balance.toString()) > 0
                              ? 'text-green dark:text-green'
                              : benefactor?.balance &&
                                parseFloat(benefactor?.balance.toString()) === 0
                              ? 'text-gray-700'
                              : 'text-red dark:text-red'
                          }`}
                        >
                          {benefactor?.balance &&
                            convertToDecimalPlaces(benefactor?.balance)}{' '}
                          €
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
