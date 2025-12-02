'use client';

import React from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import { motion, AnimatePresence } from 'framer-motion';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { useTranslations } from 'next-intl';

interface BasicInformationProps {
  vehicle: TVehicle | undefined;
}

const BasicInformation: React.FC<BasicInformationProps> = ({ vehicle }) => {
  const { t } = useCommonTranslation();
  const tForms = useTranslations('forms');
  const disclosureName = 'basic-information';
  const localStorageKey = 'vehicle-detail-view';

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
              className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring dark:bg-gray-200 dark:text-gray-800"
            >
              <h2>{t('vehicleDetails.basicInformation')}</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key="basic-info"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <div className="relative flex flex-wrap justify-between gap-4 px-5 py-6">
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('labels.vehicleName')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {vehicle?.name || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('labels.licensePlate')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {vehicle?.license_plate || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('labels.brand')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {vehicle?.brand || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('labels.model')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {vehicle?.model || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('labels.vehicleType')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {vehicle?.vehicle_type || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('labels.year')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {vehicle?.year || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('labels.color')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {vehicle?.color || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('labels.vin')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {vehicle?.vin || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('labels.chassisNumber')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {vehicle?.chassis_no || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('labels.status')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {vehicle?.status || '------'}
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

export default BasicInformation;
