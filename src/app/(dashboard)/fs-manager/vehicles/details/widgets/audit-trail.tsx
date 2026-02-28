'use client';

import React, { useMemo } from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { useQuery } from '@tanstack/react-query';
import { auditLogsApi } from '@/data/api/audit/audit-logs-api';
import { convertAuditLogsToTimelineData } from '@/types/audit-logs';
import { Button } from '@/components/ui/button';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { AuditHistoryModal } from '@/components/audit/audit-history-modal';
import TimelineComponent from '@/components/ui/timeline-component';
import { Spinner } from '@heroui/react';
import { Empty } from 'rizzui';
import { useLocale } from 'next-intl';
import type { SupportedLocale } from '@/utils/translation-helpers';

interface AuditTrailProps {
  vehicleId: string;
  vehicleName?: string;
}

const AuditTrail: React.FC<AuditTrailProps> = ({ vehicleId, vehicleName }) => {
  const { t } = useCommonTranslation();
  const locale = useLocale() as SupportedLocale;
  const { openModal, closeModal } = useStackedModal();
  const disclosureName = 'audit-trail';
  const localStorageKey = 'vehicle-detail-view';

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName,
    false
  );

  const { data: auditLogs, isLoading } = useQuery({
    queryKey: ['audit-logs', 'Vehicle', vehicleId],
    queryFn: () =>
      auditLogsApi.getEntityAuditLogs('Vehicle', vehicleId, { limit: 5 }),
    enabled: !!vehicleId,
    staleTime: 60_000,
  });

  const timelineData = useMemo(() => {
    if (!auditLogs || !Array.isArray(auditLogs)) return [];
    return convertAuditLogsToTimelineData(auditLogs, t, locale);
  }, [auditLogs, t, locale]);

  const handleViewFullHistory = () => {
    openModal(
      <AuditHistoryModal
        entityType="Vehicle"
        entityId={vehicleId}
        entityName={vehicleName}
        onClose={closeModal}
      />,
      { size: 'xl' }
    );
  };

  return (
    <div className="w-full overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-50 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring dark:bg-gray-100 dark:text-gray-800"
            >
              <div className="flex items-center gap-2">
                <h2>{t('vehicleDetails.auditTrail')}</h2>
              </div>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-4 w-4 text-gray-600 transition-transform`}
              />
            </Disclosure.Button>

            <AnimatePresence initial={false}>
              {open && (
                <Disclosure.Panel
                  static
                  as={motion.div}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: 'easeInOut' }}
                  className="overflow-hidden"
                >
                  <div className="p-5">
                    {isLoading && (
                      <div className="flex items-center justify-center py-6">
                        <Spinner size="sm" color="primary" />
                      </div>
                    )}

                    {!isLoading && timelineData.length === 0 && (
                      <Empty
                        text={t('vehicleDetails.noAuditLogs')}
                        textClassName="text-sm text-gray-500"
                      />
                    )}

                    {!isLoading && timelineData.length > 0 && (
                      <div className="space-y-4">
                        <TimelineComponent data={timelineData} />

                        <div className="flex justify-center pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleViewFullHistory}
                          >
                            {t('vehicleDetails.viewFullHistory')}
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </Disclosure.Panel>
              )}
            </AnimatePresence>
          </>
        )}
      </Disclosure>
    </div>
  );
};

export default AuditTrail;
