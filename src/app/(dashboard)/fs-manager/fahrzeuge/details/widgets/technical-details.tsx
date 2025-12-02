'use client';

import React from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import { motion, AnimatePresence } from 'framer-motion';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { useTranslations } from 'next-intl';

interface TechnicalDetailsProps {
  vehicle: TVehicle | undefined;
}

const TechnicalDetails: React.FC<TechnicalDetailsProps> = ({ vehicle }) => {
  const { t } = useCommonTranslation();
  const tForms = useTranslations('forms');
  const disclosureName = 'technical-details';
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
              <h2>{t('vehicleDetails.technicalDetails')}</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key="technical-details"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <div className="relative flex flex-wrap justify-between gap-4 px-5 py-6">
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('labels.transmission')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {vehicle?.transmission || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('labels.currentMileage')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {vehicle?.current_millage
                          ? `${vehicle.current_millage} km`
                          : '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('labels.fuelType')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {vehicle?.fuel_type || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('labels.seats')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {vehicle?.seats || '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('labels.registrationDate')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {vehicle?.registration_date
                          ? new Date(
                              vehicle.registration_date
                            ).toLocaleDateString('de-DE')
                          : '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('labels.nextInspection')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {vehicle?.next_inspection_date
                          ? new Date(
                              vehicle.next_inspection_date
                            ).toLocaleDateString('de-DE')
                          : '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('labels.insuranceExpiry')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {vehicle?.insurance_expiry
                          ? new Date(
                              vehicle.insurance_expiry
                            ).toLocaleDateString('de-DE')
                          : '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('labels.purchaseDate')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {vehicle?.purchase_date
                          ? new Date(vehicle.purchase_date).toLocaleDateString(
                              'de-DE'
                            )
                          : '------'}
                      </p>
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('labels.purchasePrice')}:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {vehicle?.purchase_price
                          ? `€${parseFloat(
                              vehicle.purchase_price
                            ).toLocaleString('de-DE', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}`
                          : '------'}
                      </p>
                    </div>
                    {vehicle?.maintenance_notes && (
                      <div className="relative flex w-full min-w-[350px] items-start">
                        <h5 className="h-fit w-[20%] text-sm font-bold">
                          {tForms('labels.maintenanceNotes')}:
                        </h5>
                        <p className="w-[80%] text-sm text-gray-700">
                          {vehicle.maintenance_notes}
                        </p>
                      </div>
                    )}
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

export default TechnicalDetails;
