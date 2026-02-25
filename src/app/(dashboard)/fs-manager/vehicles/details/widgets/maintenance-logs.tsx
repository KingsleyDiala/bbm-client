'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import {
  PiCaretUpBold,
  PiTrashBold,
  PiPencilSimpleBold,
  PiXBold,
} from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import { TVehicleMaintenanceLog } from '@/data/api/helper/fahrschule/vehicle';
import { Button } from '@/components/ui/button';
import { ActionIcon } from '@/components/ui/action-icon';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { Title } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import HeroUIDatepicker from '@/components/ui/heroui-datepicker';
import SelectLoader from '@/components/loader/select-loader';
import { toast } from 'react-hot-toast';
import { Empty } from 'rizzui';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  { ssr: false, loading: () => <SelectLoader /> }
);

const MAINTENANCE_TYPES = [
  'oil_change',
  'tire_change',
  'brake_service',
  'inspection',
  'tuv',
  'insurance_renewal',
  'repair',
  'other',
] as const;

interface MaintenanceLogsProps {
  vehicleId: string;
}

const MaintenanceLogs: React.FC<MaintenanceLogsProps> = ({ vehicleId }) => {
  const { t } = useCommonTranslation();
  const disclosureName = 'maintenance-logs';
  const localStorageKey = 'vehicle-detail-view';

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName,
    false
  );

  const { data: logs, isLoading } = useQuery({
    queryKey: ['vehicle-maintenance-logs', vehicleId],
    queryFn: async () => {
      const response = await vehicleApi.getMaintenanceLogs(vehicleId);
      return response.data;
    },
    enabled: !!vehicleId,
  });

  return (
    <div className="w-full overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-30 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring dark:bg-gray-100 dark:text-gray-800"
            >
              <h2>{t('vehicleDetails.maintenanceHistory')}</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key="maintenance-logs"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <div className="px-5 py-6">
                    {isLoading ? (
                      <div className="py-4 text-center text-sm text-gray-500">
                        ...
                      </div>
                    ) : !logs?.length ? (
                      <Empty
                        className="py-5"
                        textClassName="mt-2 text-sm"
                        text={t('vehicleDetails.noMaintenanceLogs')}
                      />
                    ) : (
                      <div className="space-y-3">
                        {(logs as TVehicleMaintenanceLog[]).map((log) => (
                          <MaintenanceLogRow
                            key={log.id}
                            log={log}
                            vehicleId={vehicleId}
                          />
                        ))}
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

function MaintenanceLogRow({
  log,
  vehicleId,
}: {
  log: TVehicleMaintenanceLog;
  vehicleId: string;
}) {
  const { t } = useCommonTranslation();
  const queryClient = useQueryClient();
  const { openModal } = useStackedModal();
  const { showError } = useFeedbackModal();
  const [isConfirming, setIsConfirming] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: () => vehicleApi.deleteMaintenanceLog(vehicleId, log.id),
    onSuccess: (response) => {
      toast.success(
        (response as any).data?.message ||
          t('toast.success.maintenanceLogDeleted')
      );
      queryClient.invalidateQueries({
        queryKey: ['vehicle-maintenance-logs', vehicleId],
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

  const handleEdit = () => {
    openModal(
      <MaintenanceLogFormModal vehicleId={vehicleId} existingLog={log} />,
      { size: 'lg' }
    );
  };

  const dateStr = new Date(log.date).toLocaleDateString('de-DE');
  const typeLabelKey =
    `vehicleDetails.maintenanceTypes.${log.type}` as any;
  const typeLabel = t(typeLabelKey) || log.type;

  return (
    <div className="rounded-lg border border-gray-200 bg-gray-0 p-3">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-gray-200 px-2 py-0.5 text-xs font-medium">
              {typeLabel}
            </span>
            <span className="text-sm text-gray-500">{dateStr}</span>
          </div>
          <p className="mt-1 text-sm">{log.description}</p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
            {log.cost && (
              <span>
                {t('vehicleDetails.maintenanceCost')}:{' '}
                {parseFloat(log.cost).toLocaleString('de-DE', {
                  style: 'currency',
                  currency: 'EUR',
                })}
              </span>
            )}
            {log.mileage_at_service && (
              <span>
                {t('vehicleDetails.mileageAtService')}:{' '}
                {log.mileage_at_service} km
              </span>
            )}
            {log.performed_by && (
              <span>
                {t('vehicleDetails.performedBy')}: {log.performed_by}
              </span>
            )}
            {log.next_due_date && (
              <span className="font-medium text-orange-600">
                {t('vehicleDetails.nextDueDate')}:{' '}
                {new Date(log.next_due_date).toLocaleDateString('de-DE')}
              </span>
            )}
            {log.next_due_mileage && (
              <span className="font-medium text-orange-600">
                {t('vehicleDetails.nextDueMileage')}:{' '}
                {log.next_due_mileage} km
              </span>
            )}
          </div>
        </div>
        <div className="ml-4 flex items-center gap-1">
          {isConfirming ? (
            <>
              <Button
                size="sm"
                color="danger"
                variant="flat"
                onClick={() => deleteMutation.mutate()}
                isLoading={deleteMutation.isPending}
              >
                {t('actions.delete')}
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
            <>
              <ActionIcon
                size="sm"
                variant="text"
                className="text-gray-500 hover:text-gray-700"
                onClick={handleEdit}
              >
                <PiPencilSimpleBold className="h-4 w-4" />
              </ActionIcon>
              <ActionIcon
                size="sm"
                variant="text"
                className="text-gray-500 hover:text-red-500"
                onClick={() => setIsConfirming(true)}
              >
                <PiTrashBold className="h-4 w-4" />
              </ActionIcon>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function MaintenanceLogFormModal({
  vehicleId,
  existingLog,
}: {
  vehicleId: string;
  existingLog?: TVehicleMaintenanceLog;
}) {
  const { t } = useCommonTranslation();
  const { closeModal } = useStackedModal();
  const { showError } = useFeedbackModal();
  const queryClient = useQueryClient();
  const isEditing = !!existingLog;

  const [type, setType] = useState(existingLog?.type || '');
  const [description, setDescription] = useState(
    existingLog?.description || ''
  );
  const [date, setDate] = useState<Date | null>(
    existingLog?.date ? new Date(existingLog.date) : new Date()
  );
  const [cost, setCost] = useState(existingLog?.cost || '');
  const [mileageAtService, setMileageAtService] = useState(
    existingLog?.mileage_at_service || ''
  );
  const [nextDueDate, setNextDueDate] = useState<Date | null>(
    existingLog?.next_due_date ? new Date(existingLog.next_due_date) : null
  );
  const [nextDueMileage, setNextDueMileage] = useState(
    existingLog?.next_due_mileage || ''
  );
  const [performedBy, setPerformedBy] = useState(
    existingLog?.performed_by || ''
  );
  const [notes, setNotes] = useState(existingLog?.notes || '');

  const isFormValid = !!type && !!date && description.trim().length > 0;

  const typeOptions = MAINTENANCE_TYPES.map((t_type) => ({
    name:
      t(`vehicleDetails.maintenanceTypes.${t_type}` as any) || t_type,
    value: t_type,
    label:
      t(`vehicleDetails.maintenanceTypes.${t_type}` as any) || t_type,
  }));

  const createMutation = useMutation({
    mutationFn: (data: Record<string, any>) =>
      vehicleApi.createMaintenanceLog(vehicleId, data),
    onSuccess: (response) => {
      toast.success(
        (response as any).data?.message ||
          t('toast.success.maintenanceLogCreated')
      );
      queryClient.invalidateQueries({
        queryKey: ['vehicle-maintenance-logs', vehicleId],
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

  const updateMutation = useMutation({
    mutationFn: (data: Record<string, any>) =>
      vehicleApi.updateMaintenanceLog(vehicleId, existingLog!.id, data),
    onSuccess: (response) => {
      toast.success(
        (response as any).data?.message ||
          t('toast.success.maintenanceLogUpdated')
      );
      queryClient.invalidateQueries({
        queryKey: ['vehicle-maintenance-logs', vehicleId],
      });
      queryClient.invalidateQueries({
        queryKey: ['vehicle', vehicleId],
      });
      closeModal();
    },
    onError: (error: any) => {
      showError(
        error?.response?.data?.message || t('toast.errors.updateFailed')
      );
    },
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!type || !description.trim() || !date) return;

    const data: Record<string, any> = {
      type,
      description: description.trim(),
      date: date.toISOString(),
    };
    if (cost) data.cost = cost;
    if (mileageAtService) data.mileage_at_service = mileageAtService;
    if (nextDueDate) data.next_due_date = nextDueDate.toISOString();
    if (nextDueMileage) data.next_due_mileage = nextDueMileage;
    if (performedBy.trim()) data.performed_by = performedBy.trim();
    if (notes.trim()) data.notes = notes.trim();

    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center justify-between border-b border-gray-200 pb-4">
        <Title as="h4" className="font-semibold">
          {isEditing
            ? t('vehicleDetails.editMaintenanceLog')
            : t('vehicleDetails.addMaintenanceLog')}
        </Title>
        <ActionIcon size="sm" variant="text" onClick={closeModal}>
          <PiXBold className="h-auto w-5" />
        </ActionIcon>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto py-4">
        <SelectDropdown
          name="maintenance-type"
          label={`${t('vehicleDetails.maintenanceType')} *`}
          options={typeOptions}
          value={type}
          onChange={(val) => setType(val as string)}
          returnType="string"
          placeholder={t('vehicleDetails.maintenanceType')}
        />
        <HeroUIDatepicker
          label={`${t('vehicleDetails.maintenanceDate')} *`}
          value={date}
          onChange={setDate}
        />
        <Textarea
          label={`${t('vehicleDetails.maintenanceDescription')} *`}
          color="primary"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          required
        />
        <div className="grid grid-cols-2 gap-4">
          <Input
            label={`${t('vehicleDetails.maintenanceCost')} (optional)`}
            color="primary"
            type="number"
            step="0.01"
            min="0"
            value={cost}
            onChange={(e) => setCost(e.target.value)}
            placeholder="0.00"
          />
          <Input
            label={`${t('vehicleDetails.mileageAtService')} (optional)`}
            color="primary"
            type="number"
            min="0"
            value={mileageAtService}
            onChange={(e) => setMileageAtService(e.target.value)}
            placeholder="km"
          />
        </div>
        <Input
          label={`${t('vehicleDetails.performedBy')} (optional)`}
          color="primary"
          value={performedBy}
          onChange={(e) => setPerformedBy(e.target.value)}
        />
        <div className="grid grid-cols-2 gap-4">
          <HeroUIDatepicker
            label={`${t('vehicleDetails.nextDueDate')} (optional)`}
            value={nextDueDate}
            onChange={setNextDueDate}
          />
          <Input
            label={`${t('vehicleDetails.nextDueMileage')} (optional)`}
            color="primary"
            type="number"
            min="0"
            value={nextDueMileage}
            onChange={(e) => setNextDueMileage(e.target.value)}
            placeholder="km"
          />
        </div>
        <Textarea
          label={`${t('vehicleDetails.maintenanceNotes')} (optional)`}
          color="primary"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
        />
      </div>

      <div className="flex shrink-0 items-center justify-end gap-4 border-t border-gray-200 pt-4">
        <Button variant="outline" onClick={closeModal} disabled={isPending}>
          {t('actions.cancel')}
        </Button>
        <Button type="submit" color="primary" isLoading={isPending} disabled={!isFormValid}>
          {t('actions.save')}
        </Button>
      </div>
    </form>
  );
}

export default MaintenanceLogs;
