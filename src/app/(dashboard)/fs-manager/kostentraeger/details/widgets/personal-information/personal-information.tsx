import React from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';

interface PersonalInformationProps {
  benefactor: TBenefactor;
}

const PersonalInformation: React.FC<PersonalInformationProps> = ({
  benefactor,
}) => {
  const disclosureName = 'personal-information';
  const localStorageKey = 'benefactor-detail-view';

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName,
    true
  );

  return (
    <div className="w-full overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-50 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className=" flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring  dark:bg-gray-200 dark:text-gray-800"
            >
              <h2>Persönliche Informationen</h2>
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
                  initial={{ opacity: 0, height: 1 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <div className="relative flex flex-wrap justify-between gap-6 px-5 py-6">
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        Firmenname:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {benefactor?.name || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        E-Mail:
                      </h5>
                      <p className="text-sm text-gray-700">
                        <a href={`mailto:${benefactor?.email || 'fallback@example.com'}`}>{benefactor?.email || 'fallback@example.com'}</a>
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        Telefon:
                      </h5>
                      <p className="text-sm text-gray-700">
                        <a href={`tel:${benefactor?.telephone}`}>+{benefactor?.telephone}</a>
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        Anmeldedatum:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {new Date(benefactor?.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {' '}
                        Adresse:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {benefactor?.address || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        Postleitzahl:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {benefactor?.postcode || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {' '}
                        Stadt:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {benefactor?.city || '------'}
                      </p>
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

export default PersonalInformation;
