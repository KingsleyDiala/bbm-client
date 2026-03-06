'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useTranslations } from 'next-intl';
import cn from '@/utils/class-names';
import {
  PiCaretLeft,
  PiCaretRight,
  PiSpinner,
  PiCheckCircle,
  PiX,
  PiCar,
  PiGear,
  PiCalendar,
  PiUsers,
  PiClipboardText,
} from 'react-icons/pi';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import {
  VehicleRegistrationStep,
  VEHICLE_STEPS,
  createFullVehicleSchema,
  type FullVehicleSchemaType,
  type VehicleFormUtils,
} from './types';

// Step Components
import StepBasicInfo from './steps/step-basic-info';
import StepTechnical from './steps/step-technical';
import StepDatesFinancial from './steps/step-dates-financial';
import StepAssignment from './steps/step-assignment';
import StepReview from './steps/step-review';

// API & Stores
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import useVehicleStore from 'store/fs-manager/vehicle-store';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import ApiError from '@/components/ui/api-error';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import AlertComponent from '@/components/alert';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import { carBrands } from '@/data/car-brands';
import {
  mapTransmissionToGerman,
  mapStatusToEnum,
  VehicleDefaultValues,
} from '../[[...id]]/form-default-values';
import compareObjects from '@/utils/compare-objects';
import { cleanArray } from '@/utils/clean-array';
import { useQueryClient } from '@tanstack/react-query';

// Step translation keys (resolved inside component via tCommon)
const STEP_LABEL_KEYS = [
  'vehicleRegistration.steps.basicInfo',
  'vehicleRegistration.steps.technical',
  'vehicleRegistration.steps.datesFinancial',
  'vehicleRegistration.steps.assignment',
  'vehicleRegistration.steps.review',
] as const;

// Step icons mapping
const STEP_ICONS = [PiCar, PiGear, PiCalendar, PiUsers, PiClipboardText];

interface VehicleRegistrationFormProps {
  vehicle?: TVehicle;
  onSuccess?: (vehicle: TVehicle) => void;
  onCancel?: () => void;
}

// Vehicle status options
const vehicleStatusKeys = [
  'active',
  'inactive',
  'inMaintenance',
  'outOfService',
  'reserved',
  'waitingForApproval',
  'pendingMaintenance',
  'damaged',
  'archived',
] as const;

const transmissionKeys = ['manual', 'automatic'] as const;

const fuelTypeKeys = [
  'petrol',
  'diesel',
  'electric',
  'hybrid',
  'plugInHybrid',
  'cng',
  'lpg',
  'hydrogen',
] as const;

const colorKeys = [
  'black',
  'white',
  'silver',
  'gray',
  'red',
  'blue',
  'green',
  'yellow',
  'orange',
  'brown',
  'beige',
  'gold',
  'purple',
] as const;

export default function VehicleRegistrationForm({
  vehicle,
  onSuccess,
  onCancel,
}: VehicleRegistrationFormProps) {
  const tForm = useTranslations('forms');
  const { t: tCommon } = useCommonTranslation();
  const { openModal, closeModal, closeAll } = useStackedModal();
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState<VehicleRegistrationStep>(
    VehicleRegistrationStep.BasicInfo
  );
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');

  // Zustand stores
  const vehicleStore = useVehicleStore();

  const isEditMode = !!vehicle;

  // Fetch form dependencies using the dedicated endpoint
  // This endpoint only requires CREATE_VEHICLES or UPDATE_VEHICLES permission,
  // not instructor/class read permissions.
  const {
    data: formDependencies,
    refetch: refreshDependencies,
    isLoading: isLoadingDependencies,
    isError: isDependenciesError,
    error: dependenciesError,
  } = useQuery({
    queryKey: ['VEHICLE_FORM_DEPENDENCIES'],
    queryFn: async () => {
      const response = await vehicleApi.getFormDependencies();
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  // Generate options using translations
  const formUtils = useMemo<VehicleFormUtils>(() => {
    return {
      brandOptions: carBrands,
      statusOptions: vehicleStatusKeys.map((key) => ({
        name: tCommon(`vehicleStatuses.${key}`),
        value: key,
      })),
      transmissionOptions: transmissionKeys.map((key) => ({
        name: tCommon(`vehicleTransmissions.${key}`),
        value: key,
      })),
      fuelTypeOptions: fuelTypeKeys.map((key) => ({
        name: tCommon(`vehicleOptions.fuelTypes.${key}`),
        value: key,
      })),
      colorOptions: colorKeys.map((key) => ({
        name: tCommon(`vehicleOptions.colors.${key}`),
        value: key,
      })),
      // Classes and instructors from the form dependencies endpoint
      classOptions: (formDependencies?.classes ?? []).map((c) => ({
        name: c.name,
        value: c.id,
      })),
      instructorOptions: (formDependencies?.instructors ?? []).map((i) => ({
        name: i.name,
        value: i.id,
      })),
      branchOptions: (formDependencies?.branches ?? []).map((b) => ({
        name: b.name,
        value: b.id,
      })),
    };
  }, [tCommon, formDependencies]);

  // Get default values for edit mode
  const getDefaultValues = useCallback((): FullVehicleSchemaType => {
    if (vehicle) {
      const defaults = VehicleDefaultValues(vehicle);
      return {
        basicInfo: {
          name: defaults.name,
          license_plate: defaults.license_plate,
          brand: defaults.brand,
          model: defaults.model,
          vehicle_type: defaults.vehicle_type,
          year: defaults.year,
          color: defaults.color,
          status: defaults.status,
        },
        technical: {
          transmission: defaults.transmission,
          vin: defaults.vin,
          chassis_no: defaults.chassis_no,
          current_millage: defaults.current_millage,
          fuel_type: defaults.fuel_type,
          seats: defaults.seats,
        },
        datesFinancial: {
          registration_date: defaults.registration_date,
          next_inspection_date: defaults.next_inspection_date,
          insurance_expiry: defaults.insurance_expiry,
          purchase_date: defaults.purchase_date,
          purchase_price: defaults.purchase_price,
        },
        assignment: {
          classes: defaults.classes,
          driving_instructors: defaults.driving_instructors,
          branches: defaults.branches,
          maintenance_notes: defaults.maintenance_notes,
        },
      };
    }

    return {
      basicInfo: {
        name: '',
        license_plate: '',
        brand: '',
        model: '',
        vehicle_type: '',
        year: '',
        color: '',
        status: 'active',
      },
      technical: {
        transmission: '',
        vin: '',
        chassis_no: '',
        current_millage: '',
        fuel_type: '',
        seats: '',
      },
      datesFinancial: {
        registration_date: '',
        next_inspection_date: '',
        insurance_expiry: '',
        purchase_date: '',
        purchase_price: '',
      },
      assignment: {
        classes: [],
        driving_instructors: [],
        branches: [],
        maintenance_notes: '',
      },
    };
  }, [vehicle]);

  // Translation function for schema
  const tValidation = (
    key: string,
    params?: Record<string, unknown>
  ): string => {
    return (
      (tForm as (key: string, params?: Record<string, unknown>) => string)(
        key,
        params
      ) || key
    );
  };

  // Form setup
  const methods = useForm<FullVehicleSchemaType>({
    resolver: zodResolver(createFullVehicleSchema(tValidation)),
    mode: 'onChange',
    defaultValues: getDefaultValues(),
  });

  const {
    handleSubmit,
    trigger,
    watch,
    formState: { isSubmitting, isDirty },
  } = methods;

  const formValues = watch();

  // Handle close with confirmation if form is dirty
  const handleClose = useCallback(() => {
    if (isDirty) {
      openModal(
        <AlertComponent
          title={(tCommon as any)('dialogs.unsavedChanges.title')}
          description={(tCommon as any)('dialogs.unsavedChanges.message')}
          cancelButton={{
            onClick: () => closeModal(),
            label: (tCommon as any)('dialogs.buttons.stay'),
            variant: 'outline',
            color: 'primary',
          }}
          actionButton={{
            onClick: () => {
              closeAll();
              onCancel?.();
            },
            label: (tCommon as any)('dialogs.buttons.discard'),
            variant: 'solid',
            color: 'danger',
          }}
        />,
        { size: 'md' }
      );
    } else {
      onCancel?.();
    }
  }, [isDirty, openModal, closeModal, closeAll, onCancel]);

  // Check if current step has all required fields filled
  const isCurrentStepComplete = useCallback(() => {
    switch (currentStep) {
      case VehicleRegistrationStep.BasicInfo:
        return !!(
          formValues.basicInfo?.name?.trim() &&
          formValues.basicInfo?.license_plate?.trim() &&
          (isEditMode || formValues.basicInfo?.status?.trim())
        );
      case VehicleRegistrationStep.Technical:
        return !!formValues.technical?.transmission?.trim();
      case VehicleRegistrationStep.DatesFinancial:
        return true; // All fields optional
      case VehicleRegistrationStep.Assignment:
        return !!(
          formValues.assignment?.classes &&
          formValues.assignment.classes.length > 0
        );
      case VehicleRegistrationStep.Review:
        return true;
      default:
        return false;
    }
  }, [currentStep, formValues, isEditMode]);

  const canProceed = isCurrentStepComplete();

  // Submit mutation
  const submitMutation = useMutation({
    mutationFn: async (data: FullVehicleSchemaType) => {
      // Flatten the data structure using English keys (matching VehicleDefaultValues format)
      const flatData = {
        name: data.basicInfo.name,
        license_plate: data.basicInfo.license_plate,
        brand: data.basicInfo.brand,
        model: data.basicInfo.model,
        vehicle_type: data.basicInfo.vehicle_type,
        year: data.basicInfo.year,
        color: data.basicInfo.color,
        status: data.basicInfo.status,
        transmission: data.technical.transmission,
        vin: data.technical.vin,
        chassis_no: data.technical.chassis_no,
        current_millage: data.technical.current_millage,
        fuel_type: data.technical.fuel_type,
        seats: data.technical.seats,
        registration_date: data.datesFinancial.registration_date,
        next_inspection_date: data.datesFinancial.next_inspection_date,
        insurance_expiry: data.datesFinancial.insurance_expiry,
        purchase_date: data.datesFinancial.purchase_date,
        purchase_price: data.datesFinancial.purchase_price,
        classes: data.assignment.classes,
        driving_instructors: data.assignment.driving_instructors,
        branches: data.assignment.branches,
        maintenance_notes: data.assignment.maintenance_notes,
      };

      if (vehicle) {
        // Update existing vehicle — compare in English format to detect actual changes
        const defaultValue = VehicleDefaultValues(vehicle);
        const updates: Record<string, unknown> = compareObjects(
          defaultValue,
          flatData
        );

        // Convert to API format before sending
        if (updates.transmission) {
          updates.transmission = mapTransmissionToGerman(
            updates.transmission as string
          );
        }
        if (updates.status) {
          updates.status = mapStatusToEnum(updates.status as string);
        }

        if (updates.classes) {
          updates.classes = cleanArray(updates.classes as string[]);
        }
        if (updates.driving_instructors) {
          updates.driving_instructors = cleanArray(
            updates.driving_instructors as string[]
          );
        }
        if (updates.branches) {
          updates.branches = cleanArray(updates.branches as string[]);
        }
        updates.id = vehicle.id;

        const response = await vehicleApi.update(updates);
        return response.data;
      } else {
        // Create new vehicle — convert to API format
        const response = await vehicleApi.create({
          ...flatData,
          transmission: mapTransmissionToGerman(flatData.transmission),
          status: mapStatusToEnum(flatData.status),
        });
        return response.data;
      }
    },
    onSuccess: (data) => {
      if (vehicle) {
        vehicleStore.updateVehicle(data);
        queryClient.invalidateQueries({ queryKey: ['vehicle', vehicle.id] });
        toast.success(tCommon('toast.success.vehicleUpdated'));
      } else {
        vehicleStore.addVehicle(data);
        toast.success(tCommon('toast.success.vehicleCreated'));
      }
      onSuccess?.(data);
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || (tCommon as any)('errors.saveFailed');
      openModal(
        <AlertComponent
          title={(tCommon as any)('dialogs.titles.error')}
          description={message}
          cancelButton={{
            onClick: () => closeModal(),
            label: 'OK',
            variant: 'solid',
            color: 'primary',
          }}
        />,
        { size: 'lg' }
      );
    },
  });

  // Step validation and navigation
  const validateCurrentStep = async (): Promise<boolean> => {
    const stepValidations: Record<
      VehicleRegistrationStep,
      () => Promise<boolean>
    > = {
      [VehicleRegistrationStep.BasicInfo]: () =>
        trigger([
          'basicInfo.name',
          'basicInfo.license_plate',
          ...(isEditMode ? [] : ['basicInfo.status' as const]),
        ]),
      [VehicleRegistrationStep.Technical]: () =>
        trigger(['technical.transmission']),
      [VehicleRegistrationStep.DatesFinancial]: () => Promise.resolve(true),
      [VehicleRegistrationStep.Assignment]: () =>
        trigger(['assignment.classes']),
      [VehicleRegistrationStep.Review]: () => Promise.resolve(true),
    };

    return stepValidations[currentStep]();
  };

  const goToStep = useCallback(
    (step: VehicleRegistrationStep) => {
      setDirection(step > currentStep ? 'forward' : 'backward');
      setCurrentStep(step);
    },
    [currentStep]
  );

  const handleNext = async () => {
    const isValid = await validateCurrentStep();
    if (!isValid) return;

    if (currentStep < VehicleRegistrationStep.Review) {
      setDirection('forward');
      setCurrentStep((prev) => (prev + 1) as VehicleRegistrationStep);
    }
  };

  const handleBack = () => {
    if (currentStep > VehicleRegistrationStep.BasicInfo) {
      setDirection('backward');
      setCurrentStep((prev) => (prev - 1) as VehicleRegistrationStep);
    }
  };

  const onSubmit = handleSubmit((data) => {
    if (currentStep !== VehicleRegistrationStep.Review) {
      return;
    }
    submitMutation.mutate(data);
  });

  // Animation variants
  const slideVariants = {
    enter: (dir: 'forward' | 'backward') => ({
      x: dir === 'forward' ? 100 : -100,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir: 'forward' | 'backward') => ({
      x: dir === 'forward' ? -100 : 100,
      opacity: 0,
    }),
  };

  if (isDependenciesError) {
    return (
      <div className="flex min-h-[600px] items-center justify-center">
        <ApiError
          error={dependenciesError as any}
          retry={refreshDependencies}
        />
      </div>
    );
  }

  if (isLoadingDependencies) {
    return (
      <div className="flex min-h-[600px] items-center justify-center">
        <div className="flex flex-col items-center justify-center text-center">
          <LoadingSpinner />
          <p className="mt-4 text-sm text-gray-500">{tCommon('loadingStates.loadingData')}</p>
        </div>
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <form onSubmit={onSubmit} className="flex h-full min-h-0 flex-col">
        {/* Header with Title and Close Button */}
        <div className="flex flex-shrink-0 items-center justify-between pb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            {isEditMode
              ? tCommon('vehicleActions.editVehicle')
              : tCommon('vehicleActions.createVehicle')}
          </h2>
          {onCancel && (
            <button
              type="button"
              onClick={handleClose}
              className="rounded-full p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
              aria-label={tCommon('dialogs.buttons.close')}
            >
              <PiX className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Progress Indicator */}
        <div className="flex-shrink-0 pb-4">
          <div className="relative">
            {/* Progress Line */}
            <div className="absolute left-0 top-5 h-0.5 w-full bg-gray-200">
              <div
                className="h-full bg-primary transition-all duration-500"
                style={{
                  width: `${(currentStep / (VEHICLE_STEPS.length - 1)) * 100}%`,
                }}
              />
            </div>

            {/* Step Indicators */}
            <div className="relative flex justify-between">
              {VEHICLE_STEPS.map((step, index) => {
                const Icon = STEP_ICONS[index];
                const isActive = currentStep === step.id;
                const isCompleted = currentStep > step.id;

                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => {
                      if (isCompleted) {
                        goToStep(step.id as VehicleRegistrationStep);
                      }
                    }}
                    disabled={!isCompleted && !isActive}
                    className={cn(
                      'flex flex-col items-center',
                      isCompleted && 'cursor-pointer',
                      !isCompleted && !isActive && 'cursor-not-allowed'
                    )}
                  >
                    <div
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-300',
                        isActive &&
                          'border-primary bg-primary text-gray-0',
                        isCompleted &&
                          'border-primary bg-primary text-gray-0',
                        !isActive &&
                          !isCompleted &&
                          'border-gray-300 bg-gray-100 text-gray-400'
                      )}
                    >
                      {isCompleted ? (
                        <PiCheckCircle className="h-5 w-5" />
                      ) : (
                        <Icon className="h-5 w-5" />
                      )}
                    </div>
                    <span
                      className={cn(
                        'mt-2 hidden text-xs font-medium sm:block',
                        isActive && 'text-primary',
                        isCompleted && 'text-primary',
                        !isActive && !isCompleted && 'text-gray-400'
                      )}
                    >
                      {tCommon(STEP_LABEL_KEYS[index])}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Step Content - Scrollable */}
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentStep}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="flex flex-1 flex-col py-4"
            >
              {currentStep === VehicleRegistrationStep.BasicInfo && (
                <StepBasicInfo
                  utils={formUtils}
                  isEditMode={isEditMode}
                  excludeVehicleId={vehicle?.id}
                />
              )}
              {currentStep === VehicleRegistrationStep.Technical && (
                <StepTechnical utils={formUtils} />
              )}
              {currentStep === VehicleRegistrationStep.DatesFinancial && (
                <StepDatesFinancial />
              )}
              {currentStep === VehicleRegistrationStep.Assignment && (
                <StepAssignment utils={formUtils} />
              )}
              {currentStep === VehicleRegistrationStep.Review && (
                <StepReview
                  utils={formUtils}
                  onGoToStep={goToStep}
                  isSubmitting={submitMutation.isPending}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer - Fixed at bottom */}
        <div className="flex flex-shrink-0 items-center justify-between border-t border-gray-200 pt-4">
          <div>
            {onCancel && currentStep === VehicleRegistrationStep.BasicInfo && (
              <Button
                color="primary"
                type="button"
                variant="outline"
                onClick={handleClose}
              >
                {tCommon('cancel')}
              </Button>
            )}
            {currentStep > VehicleRegistrationStep.BasicInfo && (
              <Button
                color="primary"
                type="button"
                variant="outline"
                onClick={handleBack}
                disabled={submitMutation.isPending || isSubmitting}
              >
                <PiCaretLeft className="mr-2 h-4 w-4" />
                {tCommon('back')}
              </Button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">
              {currentStep + 1} / {VEHICLE_STEPS.length}
            </span>

            {currentStep < VehicleRegistrationStep.Review ? (
              <Button
                color="primary"
                type="button"
                onClick={handleNext}
                disabled={!canProceed}
              >
                {tCommon('next')}
                <PiCaretRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button
                color="primary"
                type="button"
                onClick={onSubmit}
                disabled={submitMutation.isPending || isSubmitting}
              >
                {submitMutation.isPending ? (
                  <>
                    <PiSpinner className="mr-2 h-4 w-4 animate-spin" />
                    {tCommon('loadingStates.saving')}
                  </>
                ) : (
                  <>
                    <PiCheckCircle className="mr-2 h-4 w-4" />
                    {isEditMode ? tCommon('update') : tCommon('save')}
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </form>
    </FormProvider>
  );
}
