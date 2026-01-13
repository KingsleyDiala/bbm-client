'use client';

import React from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import InvoicesTable from './tables/invoices-table';

interface InvoicesWidgetProps {
  benefactor?: TBenefactor;
}

const Invoices: React.FC<InvoicesWidgetProps> = ({ benefactor }) => {
  const t = useTranslations('invoice');
  const disclosureName = 'invoices';
  const localStorageKey = 'benefactor-detail-view';

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName,
    false
  );

  return (
    <div className="w-full rounded-lg bg-gray-100 transition-all duration-200 ease-in-out dark:bg-gray-50 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring dark:bg-gray-100 dark:text-gray-800"
            >
              <h2>{t('title')}</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key={'invoices-widget'}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 498 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                >
                  <Disclosure.Panel
                    className="w-full rounded-lg px-5 py-7 text-sm text-gray-500"
                    static
                  >
                    {benefactor?.id && (
                      <InvoicesTable
                        variant="classic"
                        benefactorId={benefactor.id}
                      />
                    )}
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

export default Invoices;
