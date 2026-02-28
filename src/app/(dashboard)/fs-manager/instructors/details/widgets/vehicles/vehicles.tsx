import React, { useEffect } from 'react';
import { Disclosure } from '@headlessui/react';
import { PiCaretUpBold } from 'react-icons/pi';
import VehicleTable from './tables/vehicle-table';
import { getColumns } from './tables/columns';
import { AnimatePresence, motion } from 'framer-motion';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import useVehicleStore from 'store/fs-manager/vehicle-store';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import toast from 'react-hot-toast';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMedia } from '@/hooks/use-media';
import { QUERY_KEYS } from '@/config/query-config';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useConfirmationModal } from '@/hooks/use-confirmation-modal';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useDisclosureState } from '@/hooks/use-disclosure-state';

type VehicleData = {
  id: string;
  name: string;
  license_plate: string;
  transmission: string;
  current_millage: string;
  classes: string[];
  status: string;
}[];

interface IVehicles {
  vehicles: TVehicle[];
  instructorId: string;
  onRefresh?: () => void;
}

const Vehicles: React.FC<IVehicles> = ({
  vehicles,
  instructorId,
  onRefresh,
}) => {
  const { t } = useCommonTranslation();
  const { isOpen, toggleDisclosure } = useDisclosureState('instructor-detail-view', 'vehicles', true);
  const store = useVehicleStore();
  const isMedium = useMedia('(max-width: 1200px)', false);
  const { closeModal } = useStackedModal();
  const confirmationModal = useConfirmationModal();
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  // RBAC: Check if user can update instructors (required for unassigning vehicles)
  const { canUpdate: canUpdateInstructor } =
    useEntityPermissions('instructors');

  // Fetch vehicles
  const vehiclesQuery = useQuery({
    queryKey: [QUERY_KEYS.VEHICLES],
    queryFn: vehicleApi.getAll,
  });

  // Handle vehicles query success/error
  useEffect(() => {
    if (vehiclesQuery.data) {
      store.setVehicles(vehiclesQuery.data.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehiclesQuery.data]);

  useEffect(() => {
    if (vehiclesQuery.error) {
      showError(t('toast.errors.loadError'), { title: t('error') });
    }
  }, [vehiclesQuery.error, t, showError]);

  // Mutation for unassigning vehicle from instructor
  const unassignMutation = useMutation({
    mutationFn: (vehicleId: string) =>
      instructorApi.unassignVehicle(instructorId, vehicleId),
    onSuccess: (response) => {
      // Use API message if available, otherwise use translation
      const successMessage =
        response.data?.message || t('toast.success.vehicleUnassigned');
      toast.success(successMessage);
      // Refetch instructor data to update the vehicles list
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.INSTRUCTORS, instructorId],
      });
      // Call onRefresh to update the instructor data in parent component
      onRefresh?.();
    },
    onError: (error: any) => {
      // Use API error message if available, otherwise use translation
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        t('toast.errors.unassigningVehicle');
      showError(errorMessage, { title: t('error') });
    },
  });

  // Handle unassign vehicle with confirmation modal
  const onUnassignVehicle = React.useCallback(
    (vehicle: any) => {
      confirmationModal({
        title: t('dialogs.titles.unassignVehicle'),
        description: t('forms.descriptions.unassignVehicleFromInstructor'),
        confirmLabel: t('forms.buttons.unassignVehicle'),
        confirmColor: 'danger',
        onConfirm: async () => {
          try {
            await unassignMutation.mutateAsync(vehicle.id);
            closeModal(); // Close the confirmation modal after successful unassignment
          } catch {
            // Error is already handled by the mutation's onError callback
            // Just close the modal
            closeModal();
          }
        },
      });
    },
    [confirmationModal, t, unassignMutation, closeModal]
  );

  const instructorVehicles = store.vehicles.filter((vehicle) =>
    vehicles.some((x) => x.id === vehicle.id)
  );

  const vehiclesData: VehicleData = instructorVehicles.map((vehicle) => {
    return {
      id: vehicle.id,
      name: vehicle.name,
      license_plate: vehicle.license_plate,
      transmission: vehicle.transmission,
      current_millage: vehicle.current_millage,
      classes: vehicle.classes.map((x) => x.name),
      status: vehicle.status,
    };
  });

  return (
    <div className="w-full rounded-lg bg-gray-100 transition-all duration-200 ease-in-out dark:bg-gray-50 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button onClick={toggleDisclosure} className=" flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring dark:bg-gray-100 dark:text-gray-800">
              <h2>{t('forms.labels.vehicle')}</h2>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key={'vehicle-table'}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 450 }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <Disclosure.Panel
                    className="rounded-lg px-5 py-5 text-sm text-gray-500 "
                    static
                  >
                    <VehicleTable
                      variant="classic"
                      title={t('forms.labels.vehicle')}
                      data={vehiclesData}
                      // @ts-ignore
                      getColumns={getColumns}
                      // RBAC: Only pass unassign handler if user has UPDATE_INSTRUCTORS permission
                      onUnassignVehicle={
                        canUpdateInstructor ? onUnassignVehicle : undefined
                      }
                      scroll={{ x: isMedium ? 1000 : 0, y: 360 }}
                    />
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

export default Vehicles;
