'use client';

import React from 'react';
import { PiCaretUpBold, PiWarningCircleBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import { motion, AnimatePresence } from 'framer-motion';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { useTranslations } from 'next-intl';
import { createSafeMarkup } from '@/utils/sanitize-html';
import cn from '@/utils/class-names';

function getExpiryWarning(
  dateStr: string | null | undefined
): { color: string; textColor: string } | null {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { color: 'text-red-600', textColor: 'text-red-600' };
  }
  if (diffDays <= 7) {
    return { color: 'text-red-500', textColor: 'text-red-500' };
  }
  if (diffDays <= 14) {
    return { color: 'text-orange-500', textColor: 'text-orange-500' };
  }
  if (diffDays <= 30) {
    return { color: 'text-yellow-600', textColor: 'text-yellow-600' };
  }
  return null;
}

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
              className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring dark:bg-gray-100 dark:text-gray-800"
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
                      {(() => {
                        const warning = getExpiryWarning(
                          vehicle?.next_inspection_date
                        );
                        return (
                          <div className="flex items-center gap-1.5">
                            <p
                              className={cn(
                                'text-sm text-gray-700',
                                warning?.textColor
                              )}
                            >
                              {vehicle?.next_inspection_date
                                ? new Date(
                                    vehicle.next_inspection_date
                                  ).toLocaleDateString('de-DE')
                                : '------'}
                            </p>
                            {warning && (
                              <PiWarningCircleBold
                                className={cn('h-4 w-4', warning.color)}
                              />
                            )}
                          </div>
                        );
                      })()}
                    </div>
                    <div className="relative flex w-[30%] min-w-[350px] items-center">
                      <h5 className="h-fit w-[40%] text-sm font-bold">
                        {tForms('labels.insuranceExpiry')}:
                      </h5>
                      {(() => {
                        const warning = getExpiryWarning(
                          vehicle?.insurance_expiry
                        );
                        return (
                          <div className="flex items-center gap-1.5">
                            <p
                              className={cn(
                                'text-sm text-gray-700',
                                warning?.textColor
                              )}
                            >
                              {vehicle?.insurance_expiry
                                ? new Date(
                                    vehicle.insurance_expiry
                                  ).toLocaleDateString('de-DE')
                                : '------'}
                            </p>
                            {warning && (
                              <PiWarningCircleBold
                                className={cn('h-4 w-4', warning.color)}
                              />
                            )}
                          </div>
                        );
                      })()}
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
                        <div
                          className="prose prose-sm w-[80%] max-w-none text-gray-700"
                          dangerouslySetInnerHTML={createSafeMarkup(
                            vehicle.maintenance_notes
                          )}
                        />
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
