'use client';

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import cn from '@/utils/class-names';
import {
  PiCaretLeft,
  PiCaretRight,
  PiSpinner,
  PiCheckCircle,
  PiX,
  PiCamera,
  PiUser,
  PiGraduationCap,
  PiClipboardText,
} from 'react-icons/pi';
import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import axios from 'axios';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import {
  InstructorRegistrationStep,
  INSTRUCTOR_STEPS,
  createFullInstructorSchema,
  type FullInstructorSchemaType,
} from './types';

// Step Components
import StepPhoto from './steps/step-photo';
import StepPersonal from './steps/step-personal';
import StepTraining from './steps/step-training';
import StepReview from './steps/step-review';

// API & Stores
import instructorApi from '@/data/api/fs-manager/instructor-api';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';
import useInstructorStore from 'store/fs-manager/instructors';
import useClassStore from 'store/fs-manager/master-data/class-store';
import useVehicleStore from 'store/fs-manager/vehicle-store';
import useBranchStore from 'store/fs-manager/master-data/branch-store';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import ApiError from '@/components/ui/api-error';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import AlertComponent from '@/components/alert';
import { TInstructor } from 'store/fs-manager/types';
import { defaultValues as getInstructorDefaultValues } from '../create-edit/components/form-default-values';
import compareObjects from '@/utils/compare-objects';
import { useQueryClient } from '@tanstack/react-query';
import { externalAPI } from '@/utils/api';
import { QUERY_KEYS } from '@/config/query-config';
import { formatPhoneForApi } from '@/utils/format-phone';
import {
  featuredImageApi,
  TFeaturedImage,
} from '@/data/api/featured-image-api';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';

// Step icons mapping
const STEP_ICONS = [PiCamera, PiUser, PiGraduationCap, PiClipboardText];

// Step label keys for translations
const STEP_LABEL_KEYS = ['photo', 'personal', 'training', 'review'] as const;

interface InstructorRegistrationFormProps {
  instructor?: Omit<TInstructor, 'vehicles'> & { vehicles: TVehicle[] };
  onSuccess?: (instructor: TInstructor) => void;
  onCancel?: () => void;
}

export default function InstructorRegistrationForm({
  instructor,
  onSuccess,
  onCancel,
}: InstructorRegistrationFormProps) {
  const tForm = useTranslations('forms');
  const t = useTranslations('common.instructorRegistration');
  const { openModal, closeModal, closeAll } = useStackedModal();
  const { showError } = useFeedbackModal();
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState<InstructorRegistrationStep>(
    InstructorRegistrationStep.Photo
  );
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');

  // Zustand stores
  const instructorStore = useInstructorStore();
  const classStore = useClassStore();
  const vehicleStore = useVehicleStore();
  const branchStore = useBranchStore();

  const isEditMode = !!instructor;

  // Fetch countries
  const countriesQuery = useQuery({
    queryKey: [QUERY_KEYS.COUNTRIES],
    queryFn: () => externalAPI.getCountries(),
    staleTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  // Fetch avatars
  const avatarsQuery = useQuery({
    queryKey: [QUERY_KEYS.AVATARS],
    queryFn: () => featuredImageApi.list(),
    select: (data) => data.data.map((img: TFeaturedImage) => img.file),
  });

  // Fetch form dependencies
  const {
    refetch: refreshDependencies,
    isLoading: isLoadingDependencies,
    isError: isDependenciesError,
    error: dependenciesError,
    data: dependenciesData,
  } = useQuery({
    queryKey: ['INSTRUCTOR_DEPENDENCIES'],
    queryFn: async () => {
      const [classResponse, vehicleResponse, branchResponse] =
        await Promise.all([
          classApi.getAll(),
          vehicleApi.getAll(),
          branchApi.getAll(),
        ]);
      return {
        classes: classResponse.data,
        vehicles: vehicleResponse.data,
        branches: branchResponse.data,
      };
    },
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    enabled: false,
  });

  // Handle dependencies data loading
  useEffect(() => {
    if (dependenciesData) {
      classStore.setClasses(dependenciesData.classes);
      vehicleStore.setVehicles(dependenciesData.vehicles);
      branchStore.setBranches(dependenciesData.branches);
    }
  }, [dependenciesData]); // eslint-disable-line react-hooks/exhaustive-deps

  // Check if data needs to be loaded
  useEffect(() => {
    const needsFetch =
      classStore.classes.length === 0 || vehicleStore.vehicles.length === 0;

    if (needsFetch) {
      refreshDependencies();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Get default values for edit mode
  const getDefaultValues = useCallback((): FullInstructorSchemaType => {
    if (instructor) {
      const defaults = getInstructorDefaultValues(instructor);
      return {
        photo: {
          image_id: defaults.image_id,
          new_image: undefined,
        },
        personal: {
          salutation: defaults.salutation,
          first_name: defaults.first_name,
          last_name: defaults.last_name,
          middle_name: defaults.middle_name,
          email: defaults.email,
          telephone: defaults.telephone,
          address: defaults.address,
          postcode: defaults.postcode,
          city: defaults.city,
          country: defaults.country,
          languages: defaults.languages ?? [],
          birthday:
            defaults.birthday instanceof Date
              ? defaults.birthday
              : new Date(defaults.birthday),
        },
        training: {
          classes: defaults.classes,
          vehicles: defaults.vehicles,
          branch_ids: defaults.branch_ids ?? [],
          active_since: defaults.active_since
            ? new Date(defaults.active_since as string | Date)
            : null,
          active_till: defaults.active_till
            ? new Date(defaults.active_till as string | Date)
            : null,
          also_active_at: defaults.also_active_at ?? '',
          additional_info: defaults.additional_info,
          website_visible: instructor?.website_visible ?? false,
        },
      };
    }

    return {
      photo: {
        image_id: undefined,
        new_image: undefined,
      },
      personal: {
        salutation: '',
        first_name: '',
        last_name: '',
        middle_name: '',
        email: '',
        telephone: '',
        address: '',
        postcode: '',
        city: '',
        country: '',
        languages: [],
        birthday: new Date(2000, 0, 1),
      },
      training: {
        classes: [],
        vehicles: [],
        branch_ids: [],
        active_since: null,
        active_till: null,
        also_active_at: '',
        additional_info: '',
        website_visible: false,
      },
    };
  }, [instructor]);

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
  const methods = useForm<FullInstructorSchemaType>({
    resolver: zodResolver(createFullInstructorSchema(tValidation)),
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
          title={t('form.unsavedChanges.title')}
          description={t('form.unsavedChanges.description')}
          cancelButton={{
            onClick: () => closeModal(),
            label: t('form.unsavedChanges.stay'),
            variant: 'outline',
            color: 'primary',
          }}
          actionButton={{
            onClick: () => {
              closeAll();
              onCancel?.();
            },
            label: t('form.unsavedChanges.discard'),
            variant: 'solid',
            color: 'danger',
          }}
        />,
        { size: 'md' }
      );
    } else {
      onCancel?.();
    }
  }, [isDirty, openModal, closeModal, closeAll, onCancel, t]);

  // Check if current step has all required fields filled
  const isCurrentStepComplete = useCallback(() => {
    switch (currentStep) {
      case InstructorRegistrationStep.Photo:
        return true; // Photo is optional
      case InstructorRegistrationStep.Personal:
        return !!(
          formValues.personal?.salutation?.trim() &&
          formValues.personal?.first_name?.trim() &&
          formValues.personal?.last_name?.trim() &&
          formValues.personal?.email?.trim() &&
          formValues.personal?.telephone?.trim() &&
          formValues.personal?.address?.trim() &&
          formValues.personal?.postcode?.trim() &&
          formValues.personal?.city?.trim() &&
          formValues.personal?.country?.trim() &&
          formValues.personal?.birthday
        );
      case InstructorRegistrationStep.Training:
        return !!(
          formValues.training?.classes &&
          formValues.training.classes.length > 0 &&
          formValues.training?.vehicles &&
          formValues.training.vehicles.length > 0
        );
      case InstructorRegistrationStep.Review:
        return true;
      default:
        return false;
    }
  }, [currentStep, formValues]);

  const canProceed = isCurrentStepComplete();

  // Submit mutation
  const submitMutation = useMutation({
    mutationFn: async (data: FullInstructorSchemaType) => {
      // Flatten the data structure
      const flatData = {
        salutation: data.personal.salutation,
        first_name: data.personal.first_name,
        last_name: data.personal.last_name,
        middle_name: data.personal.middle_name,
        email: data.personal.email,
        telephone: formatPhoneForApi(data.personal.telephone),
        address: data.personal.address,
        postcode: data.personal.postcode,
        city: data.personal.city,
        country: data.personal.country,
        languages: data.personal.languages || [],
        birthday: data.personal.birthday,
        branch_ids: data.training.branch_ids || [],
        active_since: data.training.active_since || undefined,
        active_till: data.training.active_till || undefined,
        also_active_at: data.training.also_active_at || undefined,
        classes: data.training.classes,
        vehicles: data.training.vehicles,
        additional_info: data.training.additional_info,
        website_visible: data.training.website_visible ?? false,
        image_id: data.photo.image_id === '' ? undefined : data.photo.image_id,
        new_image: data.photo.new_image,
      };

      if (instructor) {
        // Update existing instructor — format original phone the same way to avoid false diffs
        const defaultValue = getInstructorDefaultValues(instructor);
        defaultValue.telephone = formatPhoneForApi(defaultValue.telephone as string);
        const updates = compareObjects(defaultValue, flatData);

        const response = await instructorApi.update(
          instructor.id,
          updates as any
        );
        return response.data;
      } else {
        // Create new instructor
        const response = await instructorApi.create(flatData as any);
        return response.data;
      }
    },
    onSuccess: (data) => {
      if (instructor) {
        instructorStore.updateInstructor(data);
        queryClient.invalidateQueries({
          queryKey: ['instructor', instructor.id],
        });
        toast.success(t('form.success.updated'));
      } else {
        instructorStore.addInstructor(data);
        toast.success(t('form.success.created'));
      }
      onSuccess?.(data);
    },
    onError: (error: unknown) => {
      if (axios.isAxiosError(error) && error.status === 409) {
        if (error.response?.data.message.toLowerCase() === 'email') {
          showError(t('form.errors.emailExists'), { title: t('form.error') });
          methods.setError(
            'personal.email',
            {
              type: 'manual',
              message: t('form.errors.emailAlreadyExists'),
            },
            { shouldFocus: true }
          );
          // Go back to personal step
          setCurrentStep(InstructorRegistrationStep.Personal);
        } else {
          showError(t('form.errors.conflict'), { title: t('form.error') });
        }
      } else {
        showError(t('form.errors.generic'), { title: t('form.error') });
      }
    },
  });

  // Step validation and navigation
  const validateCurrentStep = async (): Promise<boolean> => {
    const stepValidations: Record<
      InstructorRegistrationStep,
      () => Promise<boolean>
    > = {
      [InstructorRegistrationStep.Photo]: () => Promise.resolve(true),
      [InstructorRegistrationStep.Personal]: () =>
        trigger([
          'personal.salutation',
          'personal.first_name',
          'personal.last_name',
          'personal.email',
          'personal.telephone',
          'personal.address',
          'personal.postcode',
          'personal.city',
          'personal.country',
          'personal.birthday',
        ]),
      [InstructorRegistrationStep.Training]: () =>
        trigger(['training.classes', 'training.vehicles']),
      [InstructorRegistrationStep.Review]: () => Promise.resolve(true),
    };

    return stepValidations[currentStep]();
  };

  const goToStep = useCallback(
    (step: InstructorRegistrationStep) => {
      setDirection(step > currentStep ? 'forward' : 'backward');
      setCurrentStep(step);
    },
    [currentStep]
  );

  const handleNext = async () => {
    const isValid = await validateCurrentStep();
    if (!isValid) return;

    if (currentStep < InstructorRegistrationStep.Review) {
      setDirection('forward');
      setCurrentStep((prev) => (prev + 1) as InstructorRegistrationStep);
    }
  };

  const handleBack = () => {
    if (currentStep > InstructorRegistrationStep.Photo) {
      setDirection('backward');
      setCurrentStep((prev) => (prev - 1) as InstructorRegistrationStep);
    }
  };

  const onSubmit = handleSubmit((data) => {
    if (currentStep !== InstructorRegistrationStep.Review) {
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

  // Get selected avatar for review — check featured avatars first, then fall back to instructor's existing image
  const selectedAvatar = useMemo(() => {
    const imageId = formValues.photo?.image_id;
    if (!imageId) return undefined;
    const featured = avatarsQuery.data?.find((img) => img.id === imageId);
    if (featured) return featured;
    // Fall back to instructor's existing image (custom upload, not a featured avatar)
    if (instructor?.image && instructor.image.id === imageId) return instructor.image;
    return undefined;
  }, [formValues.photo?.image_id, avatarsQuery.data, instructor?.image]);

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
          <p className="mt-4 text-sm text-gray-500">{t('form.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <form onSubmit={onSubmit} className="flex h-full min-h-0 flex-col">
        {/* Header with Close Button */}
        <div className="flex flex-shrink-0 items-center justify-end pb-4">
          {onCancel && (
            <button
              type="button"
              onClick={handleClose}
              className="rounded-full p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
              aria-label={t('form.close')}
            >
              <PiX className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Progress Indicator */}
        <div className="flex-shrink-0 px-6 pb-6">
          <div className="relative">
            {/* Progress Line */}
            <div className="absolute left-0 top-5 h-0.5 w-full bg-gray-200">
              <div
                className="h-full bg-primary transition-all duration-500"
                style={{
                  width: `${
                    (currentStep / (INSTRUCTOR_STEPS.length - 1)) * 100
                  }%`,
                }}
              />
            </div>

            {/* Step Indicators */}
            <div className="relative flex justify-between">
              {INSTRUCTOR_STEPS.map((step, index) => {
                const Icon = STEP_ICONS[index];
                const isActive = currentStep === step.id;
                const isCompleted = currentStep > step.id;

                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => {
                      if (isCompleted) {
                        goToStep(step.id as InstructorRegistrationStep);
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
                          'border-primary bg-primary text-gray-50 dark:text-gray-800',
                        isCompleted &&
                          'border-primary bg-primary text-gray-50 dark:text-gray-800',
                        !isActive &&
                          !isCompleted &&
                          'border-gray-300 bg-gray-50 text-gray-400 dark:bg-gray-30'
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
                      {t(`stepLabels.${STEP_LABEL_KEYS[index]}`)}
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
              {currentStep === InstructorRegistrationStep.Photo && (
                <StepPhoto existingImage={instructor?.image} />
              )}
              {currentStep === InstructorRegistrationStep.Personal && (
                <StepPersonal
                  countries={countriesQuery.data}
                />
              )}
              {currentStep === InstructorRegistrationStep.Training && (
                <StepTraining
                  classes={classStore.classes}
                  vehicles={vehicleStore.vehicles}
                  branches={branchStore.branches}
                  instructorId={instructor?.id}
                />
              )}
              {currentStep === InstructorRegistrationStep.Review && (
                <StepReview
                  classes={classStore.classes}
                  vehicles={vehicleStore.vehicles}
                  branches={branchStore.branches}
                  onGoToStep={goToStep}
                  selectedAvatar={selectedAvatar}
                  uploadedImage={formValues.photo?.new_image}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer - Fixed at bottom */}
        <div className="flex flex-shrink-0 items-center justify-between border-t border-gray-200 pt-4">
          <div>
            {onCancel && currentStep === InstructorRegistrationStep.Photo && (
              <Button
                color="primary"
                type="button"
                variant="outline"
                onClick={handleClose}
              >
                {t('form.cancel')}
              </Button>
            )}
            {currentStep > InstructorRegistrationStep.Photo && (
              <Button
                color="primary"
                type="button"
                variant="outline"
                onClick={handleBack}
                disabled={submitMutation.isPending || isSubmitting}
              >
                <PiCaretLeft className="mr-2 h-4 w-4" />
                {t('form.back')}
              </Button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">
              {currentStep + 1} / {INSTRUCTOR_STEPS.length}
            </span>

            {currentStep < InstructorRegistrationStep.Review ? (
              <Button
                color="primary"
                type="button"
                onClick={handleNext}
                disabled={!canProceed}
              >
                {t('form.next')}
                <PiCaretRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button
                color="primary"
                type="button"
                onClick={onSubmit}
                disabled={
                  submitMutation.isPending ||
                  isSubmitting ||
                  (isEditMode && !isDirty)
                }
              >
                {submitMutation.isPending ? (
                  <>
                    <PiSpinner className="mr-2 h-4 w-4 animate-spin" />
                    {t('form.saving')}
                  </>
                ) : (
                  <>
                    <PiCheckCircle className="mr-2 h-4 w-4" />
                    {isEditMode ? t('form.update') : t('form.save')}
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
