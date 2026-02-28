'use client';

import { useCallback, useMemo, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useMutation, useQueryClient } from '@tanstack/react-query';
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
import { useRoles } from '@/hooks/api/use-roles';
import compareObjects from '@/utils/compare-objects';
import { parseDateValue, parseDateWithFallback } from '@/utils/form-helpers';
import { formatPhoneForApi } from '@/utils/format-phone';
import { useStackedModal } from '../../modal-views/modal-stack/use-modal-stack';
import AlertComponent from '@/components/alert';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import useAuth from '@/hooks/use-auth';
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

const stepIcons = [PiUserBold, PiEnvelopeBold, PiKeyBold, PiCheckCircleBold];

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
  const t = useTranslations('roles.userRegistration');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { openModal, closeModal } = useStackedModal();
  const { showError } = useFeedbackModal();
  const { can } = useAuth();
  const canManageRoles = can.manageRoles();

  // Fetch roles for the dropdown
  const { data: roles = [] } = useRoles();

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
        roles:
          user?.roles?.map((accountRole) => accountRole.role.id) ?? undefined,
        status: user?.status ?? '',
        active_since: parseDateWithFallback(user?.active_since),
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
      toast.success(t('success.created'));
      queryClient.invalidateQueries({ queryKey: ['users'] });
      onSuccess?.();
      closeModal();
    },
    onError: (error: any) => {
      if (error?.response?.status === 409) {
        showError(error?.response?.data?.message || t('errors.emailTaken'), {
          title: tCommon('error'),
        });
      } else {
        showError(
          error?.response?.data?.message ||
            error?.message ||
            t('errors.createFailed'),
          { title: tCommon('error') }
        );
      }
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: (data: any) => userApi.update(user!.id, data),
    onSuccess: () => {
      toast.success(t('success.updated'));
      queryClient.invalidateQueries({ queryKey: ['users'] });
      onSuccess?.();
      closeModal();
    },
    onError: (error: any) => {
      if (error?.response?.status === 409) {
        showError(error?.response?.data?.message || t('errors.emailTaken'), {
          title: tCommon('error'),
        });
      } else {
        showError(
          error?.response?.data?.message ||
            error?.message ||
            t('errors.updateFailed'),
          { title: tCommon('error') }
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
  const goToStep = useCallback(
    (step: UserRegistrationStep) => {
      setDirection(step > currentStep ? 1 : -1);
      setCurrentStep(step);
    },
    [currentStep]
  );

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
      phone: formatPhoneForApi(data.contact.phone),
      address: data.contact.address,
      postcode: data.contact.postcode,
      city: data.contact.city,
      country: data.contact.country,
      roles: data.access.roles,
      status: data.access.status,
      active_since: data.access.active_since,
    };

    const cleanedData = cleanObject(flatData);

    if (isEditMode && user) {
      const originalRoleIds = user.roles?.map((ar) => ar.role.id) ?? [];
      const originalFlat = {
        salutation: user.salutation ?? '',
        first_name: user.first_name ?? '',
        middle_name: user.middle_name ?? '',
        last_name: user.last_name ?? '',
        birthday: parseDateValue(user.birthday),
        email: user.email ?? '',
        phone: formatPhoneForApi(user.phone),
        address: user.address ?? '',
        postcode: user.postcode ?? '',
        city: user.city ?? '',
        country: user.country ?? '',
        roles: originalRoleIds.length > 0 ? originalRoleIds : undefined,
        status: user.status ?? '',
        active_since: parseDateWithFallback(user.active_since),
      };
      const changes = compareObjects(
        originalFlat,
        cleanedData as typeof originalFlat
      );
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
          title={t('unsavedChanges.title')}
          description={t('unsavedChanges.message')}
          cancelButton={{
            onClick: () => closeModal(),
            label: t('unsavedChanges.stay'),
            variant: 'outline',
            color: 'primary',
          }}
          actionButton={{
            onClick: () => {
              closeModal(); // Close the alert
              closeModal(); // Close the form modal
              onCancel?.();
            },
            label: t('unsavedChanges.discard'),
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
  }, [isDirty, openModal, closeModal, onCancel, t]);

  // Render step content
  const renderStep = () => {
    switch (currentStep) {
      case UserRegistrationStep.Personal:
        return <StepPersonal />;
      case UserRegistrationStep.Contact:
        return <StepContact />;
      case UserRegistrationStep.Access:
        return (
          <StepAccess
            isEditMode={isEditMode}
            roles={roles}
            canManageRoles={canManageRoles}
          />
        );
      case UserRegistrationStep.Review:
        return (
          <StepReview
            onGoToStep={goToStep}
            isSubmitting={
              isSubmitting ||
              createMutation.isPending ||
              updateMutation.isPending
            }
            roles={roles}
          />
        );
      default:
        return null;
    }
  };

  const isLastStep = currentStep === UserRegistrationStep.Review;
  const isFirstStep = currentStep === UserRegistrationStep.Personal;

  // Prevent all form submission - we handle everything via button clicks
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleFormSubmit}
        className={cn('flex h-full min-h-0 flex-col', className)}
      >
        {/* Header */}
        <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-200 py-4">
          <Title as="h3" className="font-semibold">
            {isEditMode ? t('editUser') : t('createUser')}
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
                <div key={step.id} className="flex flex-1 items-center">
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
                      isCompleted &&
                        'cursor-pointer text-green-600 hover:bg-gray-100',
                      !isActive &&
                        !isCompleted &&
                        'cursor-default text-gray-400'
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
                      {t(`steps.${step.key}`)}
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
              className="py-6"
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer - Fixed at bottom */}
        <div className="flex flex-shrink-0 items-center justify-between border-t border-gray-200 py-4">
          <Button
            type="button"
            variant="outline"
            onClick={goBack}
            disabled={isFirstStep}
            className={cn(isFirstStep && 'invisible')}
          >
            <PiCaretLeft className="mr-1 h-4 w-4" />
            {t('actions.back')}
          </Button>

          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={handleClose}>
              {t('actions.cancel')}
            </Button>

            {isLastStep ? (
              <Button
                type="button"
                color="primary"
                onClick={handleSubmit(onSubmit)}
                isLoading={
                  isSubmitting ||
                  createMutation.isPending ||
                  updateMutation.isPending
                }
                disabled={
                  isSubmitting ||
                  createMutation.isPending ||
                  updateMutation.isPending
                }
              >
                {isEditMode ? t('actions.update') : t('actions.save')}
              </Button>
            ) : (
              <Button type="button" color="primary" onClick={goNext}>
                {t('actions.next')}
                <PiCaretRight className="ml-1 h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </form>
    </FormProvider>
  );
}
