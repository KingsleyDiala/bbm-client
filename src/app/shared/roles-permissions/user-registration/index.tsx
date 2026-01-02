'use client';

import { useCallback, useMemo, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useMutation, useQueryClient } from 'react-query';
import toast from 'react-hot-toast';
import cn from '@/utils/class-names';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ActionIcon } from '@/components/ui/action-icon';
import { Title } from '@/components/ui/text';
import {
  PiXBold,
  PiUserBold,
  PiEnvelopeBold,
  PiKeyBold,
  PiCheckCircleBold,
  PiCaretLeft,
  PiCaretRight,
} from 'react-icons/pi';
import userApi from '@/data/api/general/user-api';
import type { TUser } from '@/data/api/helper/user';
import { cleanObject } from '@/utils/clean-object';
import compareObjects from '@/utils/compare-objects';
import { parseDateValue, parseDateWithFallback } from '@/utils/form-helpers';
import { useStackedModal } from '../../modal-views/modal-stack/use-modal-stack';
import AlertComponent from '@/components/alert';
import StepPersonal from './steps/step-personal';
import StepContact from './steps/step-contact';
import StepAccess from './steps/step-access';
import StepReview from './steps/step-review';
import {
  UserRegistrationStep,
  USER_STEPS,
  createFullUserSchema,
  type FullUserSchemaType,
} from './types';

// Animation variants
const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
  }),
  center: {
    zIndex: 1,
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    zIndex: 0,
    x: direction < 0 ? 300 : -300,
    opacity: 0,
  }),
};

const stepIcons = [
  PiUserBold,
  PiEnvelopeBold,
  PiKeyBold,
  PiCheckCircleBold,
];

interface UserRegistrationFormProps {
  user?: TUser;
  onSuccess?: () => void;
  onCancel?: () => void;
  className?: string;
}

export default function UserRegistrationForm({
  user,
  onSuccess,
  onCancel,
  className,
}: UserRegistrationFormProps) {
  const isEditMode = Boolean(user);
  const tForm = useTranslations('forms');
  const queryClient = useQueryClient();
  const { openModal, closeModal } = useStackedModal();

  const [currentStep, setCurrentStep] = useState<UserRegistrationStep>(
    UserRegistrationStep.Personal
  );
  const [direction, setDirection] = useState(0);

  // Default values
  const defaultValues = useMemo(
    () => ({
      personal: {
        salutation: user?.salutation ?? '',
        first_name: user?.first_name ?? '',
        middle_name: user?.middle_name ?? '',
        last_name: user?.last_name ?? '',
        birthday: parseDateValue(user?.birthday),
      },
      contact: {
        email: user?.email ?? '',
        phone: user?.phone ?? '',
        address: user?.address ?? '',
        postcode: user?.postcode ?? '',
        city: user?.city ?? '',
        country: user?.country ?? '',
      },
      access: {
        roles: undefined,
        status: user?.status ?? '',
        active_since: parseDateWithFallback(user?.active_since),
        temporary_password: isEditMode ? '' : undefined,
      },
    }),
    [user, isEditMode]
  );

  // Create form with full schema
  const methods = useForm<FullUserSchemaType>({
    resolver: zodResolver(createFullUserSchema(tForm, isEditMode)),
    defaultValues,
    mode: 'onChange',
  });

  const {
    handleSubmit,
    trigger,
    formState: { isSubmitting, isDirty },
  } = methods;

  // Create mutation
  const createMutation = useMutation({
    mutationFn: (data: any) => userApi.create(data),
    onSuccess: () => {
      toast.success('Benutzer erfolgreich angelegt');
      queryClient.invalidateQueries('users');
      onSuccess?.();
      closeModal();
    },
    onError: (error: any) => {
      if (error?.response?.status === 409) {
        toast.error('E-Mail bereits vergeben');
      } else {
        toast.error(
          error?.response?.data?.message || 'Fehler beim Anlegen des Benutzers'
        );
      }
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: (data: any) => userApi.update(user!.id, data),
    onSuccess: () => {
      toast.success('Benutzer erfolgreich aktualisiert');
      queryClient.invalidateQueries('users');
      onSuccess?.();
      closeModal();
    },
    onError: (error: any) => {
      if (error?.response?.status === 409) {
        toast.error('E-Mail bereits vergeben');
      } else {
        toast.error(
          error?.response?.data?.message ||
            'Fehler beim Aktualisieren des Benutzers'
        );
      }
    },
  });

  // Validate step and get fields to validate
  const getStepFields = (step: UserRegistrationStep): string[] => {
    switch (step) {
      case UserRegistrationStep.Personal:
        return [
          'personal.salutation',
          'personal.first_name',
          'personal.last_name',
          'personal.birthday',
        ];
      case UserRegistrationStep.Contact:
        return ['contact.email'];
      case UserRegistrationStep.Access:
        return ['access.status', 'access.active_since'];
      default:
        return [];
    }
  };

  // Validate current step
  const validateStep = async (step: UserRegistrationStep): Promise<boolean> => {
    const fields = getStepFields(step);
    if (fields.length === 0) return true;

    const result = await trigger(fields as any);
    return result;
  };

  // Step navigation
  const goToStep = useCallback((step: UserRegistrationStep) => {
    setDirection(step > currentStep ? 1 : -1);
    setCurrentStep(step);
  }, [currentStep]);

  const goNext = useCallback(async () => {
    const isValid = await validateStep(currentStep);
    if (!isValid) return;

    if (currentStep < UserRegistrationStep.Review) {
      setDirection(1);
      setCurrentStep((prev) => (prev + 1) as UserRegistrationStep);
    }
  }, [currentStep, validateStep]);

  const goBack = useCallback(() => {
    if (currentStep > UserRegistrationStep.Personal) {
      setDirection(-1);
      setCurrentStep((prev) => (prev - 1) as UserRegistrationStep);
    }
  }, [currentStep]);

  // Handle form submission
  const onSubmit = async (data: FullUserSchemaType) => {
    // Flatten data for API
    const flatData = {
      salutation: data.personal.salutation,
      first_name: data.personal.first_name,
      middle_name: data.personal.middle_name,
      last_name: data.personal.last_name,
      birthday: data.personal.birthday,
      email: data.contact.email,
      phone: data.contact.phone,
      address: data.contact.address,
      postcode: data.contact.postcode,
      city: data.contact.city,
      country: data.contact.country,
      roles: data.access.roles,
      status: data.access.status,
      active_since: data.access.active_since,
      temporary_password: data.access.temporary_password,
    };

    const cleanedData = cleanObject(flatData);

    if (isEditMode && user) {
      const originalFlat = {
        salutation: user.salutation ?? '',
        first_name: user.first_name ?? '',
        middle_name: user.middle_name ?? '',
        last_name: user.last_name ?? '',
        birthday: parseDateValue(user.birthday),
        email: user.email ?? '',
        phone: user.phone ?? '',
        address: user.address ?? '',
        postcode: user.postcode ?? '',
        city: user.city ?? '',
        country: user.country ?? '',
        roles: undefined,
        status: user.status ?? '',
        active_since: parseDateWithFallback(user.active_since),
        temporary_password: '',
      };
      const changes = compareObjects(originalFlat, cleanedData as typeof originalFlat);
      updateMutation.mutate(changes);
    } else {
      createMutation.mutate(cleanedData);
    }
  };

  // Handle close with unsaved changes check
  const handleClose = useCallback(() => {
    if (isDirty) {
      openModal(
        <AlertComponent
          title="Ungespeicherte Änderungen"
          description="Sie haben ungespeicherte Änderungen. Möchten Sie wirklich fortfahren?"
          cancelButton={{
            onClick: () => closeModal(),
            label: 'Bleiben',
            variant: 'outline',
            color: 'primary',
          }}
          actionButton={{
            onClick: () => {
              closeModal(); // Close the alert
              closeModal(); // Close the form modal
              onCancel?.();
            },
            label: 'Verwerfen',
            variant: 'solid',
            color: 'danger',
          }}
        />,
        { size: 'md' }
      );
    } else {
      onCancel?.();
      closeModal();
    }
  }, [isDirty, openModal, closeModal, onCancel]);

  // Render step content
  const renderStep = () => {
    switch (currentStep) {
      case UserRegistrationStep.Personal:
        return <StepPersonal />;
      case UserRegistrationStep.Contact:
        return <StepContact />;
      case UserRegistrationStep.Access:
        return <StepAccess isEditMode={isEditMode} />;
      case UserRegistrationStep.Review:
        return (
          <StepReview
            onGoToStep={goToStep}
            isSubmitting={isSubmitting || createMutation.isLoading || updateMutation.isLoading}
          />
        );
      default:
        return null;
    }
  };

  const isLastStep = currentStep === UserRegistrationStep.Review;
  const isFirstStep = currentStep === UserRegistrationStep.Personal;

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className={cn('flex h-full min-h-0 flex-col', className)}
      >
        {/* Header */}
        <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-200 px-6 py-4">
          <Title as="h3" className="font-semibold">
            {isEditMode ? 'Benutzer bearbeiten' : 'Benutzer anlegen'}
          </Title>
          <ActionIcon size="sm" variant="text" onClick={handleClose}>
            <PiXBold className="h-auto w-5" />
          </ActionIcon>
        </div>

        {/* Step Indicator */}
        <div className="flex-shrink-0 border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            {USER_STEPS.map((step, index) => {
              const Icon = stepIcons[index];
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;

              return (
                <div
                  key={step.id}
                  className="flex flex-1 items-center"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (isCompleted || isActive) {
                        goToStep(step.id as UserRegistrationStep);
                      }
                    }}
                    className={cn(
                      'flex items-center gap-2 rounded-lg px-3 py-2 transition-colors',
                      isActive && 'bg-primary/10 text-primary',
                      isCompleted && 'cursor-pointer text-green-600 hover:bg-gray-100',
                      !isActive && !isCompleted && 'cursor-default text-gray-400'
                    )}
                    disabled={!isCompleted && !isActive}
                  >
                    <div
                      className={cn(
                        'flex h-8 w-8 items-center justify-center rounded-full',
                        isActive && 'bg-primary text-gray-0',
                        isCompleted && 'bg-green-500 text-gray-0',
                        !isActive && !isCompleted && 'bg-gray-200 text-gray-500'
                      )}
                    >
                      {isCompleted ? (
                        <PiCheckCircleBold className="h-4 w-4" />
                      ) : (
                        <Icon className="h-4 w-4" />
                      )}
                    </div>
                    <span className="hidden text-sm font-medium sm:block">
                      {step.key === 'personal' && 'Persönlich'}
                      {step.key === 'contact' && 'Kontakt'}
                      {step.key === 'access' && 'Zugang'}
                      {step.key === 'review' && 'Prüfung'}
                    </span>
                  </button>
                  {index < USER_STEPS.length - 1 && (
                    <div
                      className={cn(
                        'mx-2 h-0.5 flex-1',
                        isCompleted ? 'bg-green-500' : 'bg-gray-200'
                      )}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Step Content - Scrollable */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={currentStep}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: 'spring', stiffness: 300, damping: 30 },
                opacity: { duration: 0.2 },
              }}
              className="px-6 py-6"
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer - Fixed at bottom */}
        <div className="flex flex-shrink-0 items-center justify-between border-t border-gray-200 px-6 py-4">
          <Button
            type="button"
            variant="outline"
            onClick={goBack}
            disabled={isFirstStep}
            className={cn(isFirstStep && 'invisible')}
          >
            <PiCaretLeft className="mr-1 h-4 w-4" />
            Zurück
          </Button>

          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={handleClose}>
              Abbrechen
            </Button>

            {isLastStep ? (
              <Button
                type="submit"
                color="primary"
                isLoading={isSubmitting || createMutation.isLoading || updateMutation.isLoading}
                disabled={isSubmitting || createMutation.isLoading || updateMutation.isLoading}
              >
                {isEditMode ? 'Aktualisieren' : 'Speichern'}
              </Button>
            ) : (
              <Button type="button" color="primary" onClick={goNext}>
                Weiter
                <PiCaretRight className="ml-1 h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </form>
    </FormProvider>
  );
}
