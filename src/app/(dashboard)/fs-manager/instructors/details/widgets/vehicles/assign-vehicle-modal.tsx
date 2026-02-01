'use client';

import React, { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import useVehicleStore from 'store/fs-manager/vehicle-store';
import useInstructorStore from 'store/fs-manager/instructors';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import toast from 'react-hot-toast';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useMutation, useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { PiShieldWarning } from 'react-icons/pi';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

const MultiSelect = dynamic(() => import('@/components/ui/multi-select'), {
  ssr: false,
  loading: () => <SelectLoader />,
});

interface AssignVehicleModalProps {
  instructorId: string;
  onClose: () => void;
  onSuccess?: () => void;
}

interface FormData {
  vehicles: string[];
}

const AssignVehicleModal: React.FC<AssignVehicleModalProps> = ({
  instructorId,
  onClose,
  onSuccess,
}) => {
  const { t } = useCommonTranslation();
  const vehicleStore = useVehicleStore();
  const instructorStore = useInstructorStore();
  const { showError } = useFeedbackModal();

  // RBAC: Secondary permission guard - check if user can update instructors
  const { canUpdate: canUpdateInstructor, isLoading: isLoadingPermissions } =
    useEntityPermissions('instructors');

  // Fetch vehicles if store is empty using react-query
  const vehiclesQuery = useQuery({
    queryKey: [QUERY_KEYS.VEHICLES],
    queryFn: vehicleApi.getAll,
    refetchOnMount: true,
    refetchInterval: 60 * 1000,
    enabled: !vehicleStore.vehicles.length,
  });

  // Update store when vehicles data is fetched
  useEffect(() => {
    if (vehiclesQuery.data) {
      vehicleStore.setVehicles(vehiclesQuery.data.data);
    }
  }, [vehiclesQuery.data]); // eslint-disable-line react-hooks/exhaustive-deps

  // Show error toast when fetch fails
  useEffect(() => {
    if (vehiclesQuery.error) {
      const error = vehiclesQuery.error as any;
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        t('toast.errors.fetchingError', { item: 'vehicles' });
      showError(errorMessage, { title: t('error') });
    }
  }, [vehiclesQuery.error, t, showError]);

  // Mutation for assigning vehicles to instructor
  const assignMutation = useMutation({
    mutationFn: (vehicleIds: string[]) =>
      instructorApi.assignVehicles(instructorId, vehicleIds),
    onSuccess: (response: any) => {
      // Use API message if available, otherwise use translation
      const successMessage =
        response.data?.message ||
        t('toast.success.vehiclesAssigned', {
          count: response.data?.data?.total_vehicles || 0,
        });
      toast.success(successMessage);
      // Refetch instructor data to get fresh data from API
      onSuccess?.();
      onClose();
    },
    onError: (error: any) => {
      // Use API error message if available, otherwise use translation
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        t('toast.errors.assigningVehicles');
      showError(errorMessage, { title: t('error') });
    },
  });

  const instructor = React.useMemo(
    () => instructorStore.getInstructor(instructorId),
    [instructorStore.instructors, instructorId]
  );

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<FormData>({
    defaultValues: {
      vehicles: [],
    },
  });

  // Watch the vehicles field to check if any are selected
  const selectedVehicles = watch('vehicles');

  // Get vehicles that are not already assigned to this instructor
  const availableVehicles = React.useMemo(() => {
    const assignedVehicleIds = new Set(
      instructor?.vehicles?.map((v) => v.id) || []
    );

    return vehicleStore.vehicles
      .filter(
        (vehicle) =>
          !assignedVehicleIds.has(vehicle.id) &&
          !vehicle.deleted_at &&
          vehicle.status?.toLowerCase() !== 'inaktiv'
      )
      .map((vehicle) => ({
        value: vehicle.id,
        name: vehicle.name,
        label: `${vehicle.name} (${vehicle.license_plate})`,
        description: `${vehicle.license_plate} | ${vehicle.transmission}`,
      }))
      .sort((a, b) => {
        if (a.name < b.name) return -1;
        if (a.name > b.name) return 1;
        return 0;
      });
  }, [vehicleStore.vehicles, instructor?.vehicles]);

  const onSubmit = async (data: FormData) => {
    if (!data.vehicles || data.vehicles.length === 0) {
      showError(
        t('forms.validation.selectAtLeastOne', {
          field: t('forms.labels.vehicle'),
        }),
        { title: t('error') }
      );
      return;
    }

    assignMutation.mutate(data.vehicles);
  };

  // Loading state for permissions
  if (isLoadingPermissions) {
    return (
      <div className="flex min-h-[400px] w-full flex-col items-center justify-center gap-4 rounded-2xl p-6 text-center">
        <p className="text-gray-600">{t('loading')}</p>
      </div>
    );
  }

  // RBAC: Secondary guard - show access denied if user somehow bypassed button guard
  if (!canUpdateInstructor) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl p-8 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
          <PiShieldWarning className="h-8 w-8 text-red-600" />
        </div>
        <h3 className="mb-2 text-lg font-semibold text-gray-900">
          {t('permissions.accessDenied')}
        </h3>
        <p className="mb-6 max-w-md text-sm text-gray-500">
          {t('permissions.noUpdatePermission')}
        </p>
        <Button variant="outline" onClick={onClose}>
          {t('dialogs.buttons.close')}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-full max-h-[600px] w-full flex-col">
      {/* Header */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">
          {t('dialogs.titles.assignVehicles')}
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          {t('forms.descriptions.assignVehiclesToInstructor')}
        </p>
      </div>

      {/* Body - scrollable */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-1 flex-col overflow-hidden"
      >
        <div className="flex-1 overflow-y-auto py-5">
          <Controller
            name="vehicles"
            control={control}
            rules={{
              required: t('forms.validation.required'),
              validate: (value) =>
                value.length > 0 || t('forms.validation.required'),
            }}
            render={({ field: { onChange, value, onBlur } }) => (
              <MultiSelect
                options={availableVehicles}
                label={`${t('forms.labels.vehicle')} *`}
                placeholder={t('forms.placeholders.searchAndSelectVehicles')}
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                multiple={true}
                withCheckbox={true}
                withChips={true}
                searchable={true}
                clearable={true}
                error={errors.vehicles?.message}
              />
            )}
          />
        </div>

        {/* Footer - fixed at bottom with border */}
        <div className="mt-2 border-t border-gray-300 py-4">
          <div className="flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={assignMutation.isPending}
            >
              {t('cancel')}
            </Button>
            <Button
              type="submit"
              color="primary"
              isLoading={assignMutation.isPending}
              disabled={
                assignMutation.isPending ||
                !selectedVehicles ||
                selectedVehicles.length === 0
              }
            >
              {t('forms.buttons.assign')}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AssignVehicleModal;
