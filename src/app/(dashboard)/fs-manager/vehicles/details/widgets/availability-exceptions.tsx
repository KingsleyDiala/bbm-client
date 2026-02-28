'use client';

import React, { useState } from 'react';
import { PiCaretUpBold, PiTrashBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import { TVehicleAvailabilityException } from '@/data/api/helper/fahrschule/vehicle';
import { Button } from '@/components/ui/button';
import { ActionIcon } from '@/components/ui/action-icon';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { Title } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import HeroUIDatepicker from '@/components/ui/heroui-datepicker';
import { toast } from 'react-hot-toast';
import { Empty } from 'rizzui';
import { PiXBold } from 'react-icons/pi';

interface AvailabilityExceptionsProps {
  vehicleId: string;
}

const AvailabilityExceptions: React.FC<AvailabilityExceptionsProps> = ({
  vehicleId,
}) => {
  const { t } = useCommonTranslation();
  const disclosureName = 'availability-exceptions';
  const localStorageKey = 'vehicle-detail-view';

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName,
    false
  );

  const { data: exceptions, isLoading } = useQuery({
    queryKey: ['vehicle-availability-exceptions', vehicleId],
    queryFn: async () => {
      const response =
        await vehicleApi.getAvailabilityExceptions(vehicleId);
      return response.data;
    },
    enabled: !!vehicleId,
  });

  return (
    <div className="w-full overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-50 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring dark:bg-gray-100 dark:text-gray-800"
            >
              <h2>{t('vehicleDetails.availabilityExceptions')}</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key="availability-exceptions"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <div className="px-5 py-6">
                    {isLoading ? (
                      <div className="py-4 text-center text-sm text-gray-500">
                        ...
                      </div>
                    ) : !exceptions?.length ? (
                      <Empty
                        className="py-5"
                        textClassName="mt-2 text-sm"
                        text={t('vehicleDetails.noExceptions')}
                      />
                    ) : (
                      <div className="space-y-3">
                        {(exceptions as TVehicleAvailabilityException[]).map(
                          (exception) => (
                            <ExceptionRow
                              key={exception.id}
                              exception={exception}
                              vehicleId={vehicleId}
                            />
                          )
                        )}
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

function ExceptionRow({
  exception,
  vehicleId,
}: {
  exception: TVehicleAvailabilityException;
  vehicleId: string;
}) {
  const { t } = useCommonTranslation();
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();
  const [isConfirming, setIsConfirming] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: () =>
      vehicleApi.deleteAvailabilityException(vehicleId, exception.id),
    onSuccess: (response) => {
      toast.success(
        (response as any).data?.message ||
          t('toast.success.exceptionDeleted')
      );
      queryClient.invalidateQueries({
        queryKey: ['vehicle-availability-exceptions', vehicleId],
      });
      queryClient.invalidateQueries({
        queryKey: ['vehicle', vehicleId],
      });
      setIsConfirming(false);
    },
    onError: (error: any) => {
      showError(
        error?.response?.data?.message || t('toast.errors.deleteFailed')
      );
    },
  });

  const startDate = new Date(exception.start).toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  const endDate = new Date(exception.end).toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-0 p-3">
      <div className="flex-1">
        <div className="text-sm font-medium">
          {startDate} — {endDate}
        </div>
        <div className="mt-1 text-sm text-gray-500">{exception.reason}</div>
      </div>
      <div className="ml-4 flex items-center gap-2">
        {isConfirming ? (
          <>
            <Button
              size="sm"
              color="danger"
              variant="flat"
              onClick={() => deleteMutation.mutate()}
              isLoading={deleteMutation.isPending}
            >
              {t('vehicleDetails.deleteException')}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsConfirming(false)}
            >
              {t('actions.cancel')}
            </Button>
          </>
        ) : (
          <ActionIcon
            size="sm"
            variant="text"
            className="text-gray-500 hover:text-red-500"
            onClick={() => setIsConfirming(true)}
          >
            <PiTrashBold className="h-4 w-4" />
          </ActionIcon>
        )}
      </div>
    </div>
  );
}

export function AddExceptionModal({ vehicleId }: { vehicleId: string }) {
  const { t } = useCommonTranslation();
  const { closeModal } = useStackedModal();
  const { showError } = useFeedbackModal();
  const queryClient = useQueryClient();
  const [start, setStart] = useState<Date | null>(new Date());
  const [end, setEnd] = useState<Date | null>(new Date());
  const [reason, setReason] = useState('');

  const isFormValid = !!start && !!end && reason.trim().length > 0;

  const createMutation = useMutation({
    mutationFn: (data: { start: string; end: string; reason: string }) =>
      vehicleApi.createAvailabilityException(vehicleId, data),
    onSuccess: (response) => {
      toast.success(
        (response as any).data?.message ||
          t('toast.success.exceptionCreated')
      );
      queryClient.invalidateQueries({
        queryKey: ['vehicle-availability-exceptions', vehicleId],
      });
      queryClient.invalidateQueries({
        queryKey: ['vehicle', vehicleId],
      });
      closeModal();
    },
    onError: (error: any) => {
      showError(
        error?.response?.data?.message || t('toast.errors.createFailed')
      );
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!start || !end || !reason.trim()) return;
    createMutation.mutate({
      start: start.toISOString(),
      end: end.toISOString(),
      reason: reason.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center justify-between border-b border-gray-200 pb-4">
        <Title as="h4" className="font-semibold">
          {t('vehicleDetails.addException')}
        </Title>
        <ActionIcon size="sm" variant="text" onClick={closeModal}>
          <PiXBold className="h-auto w-5" />
        </ActionIcon>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto py-4">
        <HeroUIDatepicker
          label={`${t('vehicleDetails.exceptionStart')} *`}
          value={start}
          onChange={setStart}
          granularity="minute"
        />
        <HeroUIDatepicker
          label={`${t('vehicleDetails.exceptionEnd')} *`}
          value={end}
          onChange={setEnd}
          granularity="minute"
          minDate={start || undefined}
        />
        <Textarea
          label={`${t('vehicleDetails.exceptionReason')} *`}
          color="primary"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={3}
          required
        />
      </div>

      <div className="flex shrink-0 items-center justify-end gap-4 border-t border-gray-200 pt-4">
        <Button
          variant="outline"
          onClick={closeModal}
          disabled={createMutation.isPending}
        >
          {t('actions.cancel')}
        </Button>
        <Button
          type="submit"
          color="primary"
          isLoading={createMutation.isPending}
          disabled={!isFormValid}
        >
          {t('actions.save')}
        </Button>
      </div>
    </form>
  );
}

export default AvailabilityExceptions;
