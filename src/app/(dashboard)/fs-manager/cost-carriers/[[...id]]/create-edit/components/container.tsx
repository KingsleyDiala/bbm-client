'use client';

import React, { useEffect, useState, useCallback } from 'react';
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
  PiBuildings,
  PiMapPin,
  PiBriefcase,
  PiX,
} from 'react-icons/pi';
import toast from 'react-hot-toast';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import AlertComponent from '@/components/alert';
import {
  createAddBenefactorSchema,
  addBenefactorInput,
} from '@/utils/validators/kostentraeger-schema';
import { BenefactorDefaultValues } from '../../form-default-values';
import benefactorApi from '@/data/api/fs-manager/benefactors-api';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';
import { getSelectOptions } from '@/utils/format-select-options';
import { camelCaseToUnderscore } from '@/utils/camelcase-to-underscore';
import type { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import { useCommonTranslation } from '@/hooks/use-translation';
import useBenefactorStore from 'store/fs-manager/benefactors';
import useBranchStore from 'store/fs-manager/master-data/branch-store';
import paymentMethodApi from '@/data/api/fs-manager/stammdaten/payment-method-api';
import usePaymentMethodStore from 'store/fs-manager/master-data/payment-methods-store';
import { cleanObject } from '@/utils/clean-object';
import compareObjects from '@/utils/compare-objects';
import { formatPhoneForApi } from '@/utils/format-phone';
import { useQueryClient } from '@tanstack/react-query';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import FetchingError from '@/components/errors/content-fetching';

// Step components
import StepGeneral from '../steps/step-general';
import StepAddress from '../steps/step-address';
import StepBusiness from '../steps/step-business';

// Types
import {
  BenefactorFormStep,
  BENEFACTOR_STEPS,
  STEP_LABEL_KEYS,
} from '../types';

// Step icons mapping
const STEP_ICONS = [PiBuildings, PiMapPin, PiBriefcase];

interface ContainerProps {
  benefactor?: TBenefactor | undefined | null;
  onClose?: VoidFunction;
}

export type SelectOption = {
  name: string;
  value: string;
};

interface FormUtils {
  branchOption: SelectOption[];
  paymentOption: SelectOption[];
}

// Animation variants defined outside component to avoid recreating on every render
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

const BenefactorContainerView: React.FC<ContainerProps> = ({
  benefactor,
  onClose,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const { t } = useCommonTranslation();
  const tForm = useTranslations('forms');
  const { showError } = useFeedbackModal();
  const { openModal, closeModal, closeAll } = useStackedModal();

  const [currentStep, setCurrentStep] = useState<BenefactorFormStep>(
    BenefactorFormStep.General
  );
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');

  const [formUtils, setFormUtils] = useState<FormUtils | undefined>({
    branchOption: [],
    paymentOption: [],
  });
  const [isLoadingUtils, setIsLoadingUtils] = useState(false);
  const [isUtilsError, setIsUtilsError] = useState(false);

  // Stores & routing
  const router = useRouter();
  const benefactorStore = useBenefactorStore();
  const paymentMethodStore = usePaymentMethodStore();
  const branchStore = useBranchStore();
  const queryClient = useQueryClient();

  const isEditMode = !!benefactor;
  const EditBenefactor = camelCaseToUnderscore({ ...benefactor } as any);

  // Form setup
  const methods = useForm<addBenefactorInput>({
    resolver: zodResolver(createAddBenefactorSchema(tForm)),
    mode: 'onChange',
    defaultValues: BenefactorDefaultValues(EditBenefactor),
  });

  const {
    handleSubmit,
    trigger,
    formState: { isSubmitting, isDirty },
  } = methods;

  // Fetch form utility data
  async function fetchFormData() {
    setIsLoadingUtils(true);
    setIsUtilsError(false);
    benefactorStore.setIsBenefactorLoading(true);
    try {
      const branchResponse = await branchApi.getAll();
      const paymentMethodResponse = await paymentMethodApi.getAll();

      setFormUtils({
        paymentOption: getSelectOptions(
          paymentMethodResponse.data,
          'name',
          'id'
        ),
        branchOption: getSelectOptions(branchResponse.data, 'name', 'id'),
      });

      branchStore.setBranches(branchResponse.data);
      paymentMethodStore.setPaymentMethods(paymentMethodResponse.data);
    } catch (error) {
      benefactorStore.setBenefactorError(error as string);
      setFormUtils(undefined);
      setIsUtilsError(true);
    } finally {
      benefactorStore.setIsBenefactorLoading(false);
      setIsLoadingUtils(false);
    }
  }

  useEffect(() => {
    if (
      !paymentMethodStore.paymentMethods.length ||
      !branchStore.branches.length
    ) {
      fetchFormData();
    } else {
      setFormUtils({
        paymentOption: getSelectOptions(
          paymentMethodStore.paymentMethods,
          'name',
          'id'
        ),
        branchOption: getSelectOptions(branchStore.branches, 'name', 'id'),
      });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle close with confirmation if form is dirty
  const handleClose = useCallback(() => {
    if (isDirty) {
      openModal(
        <AlertComponent
          title={t('dialogs.unsavedChanges.title')}
          description={t('dialogs.unsavedChanges.message')}
          cancelButton={{
            onClick: () => closeModal(),
            label: t('dialogs.buttons.stay'),
            variant: 'outline',
            color: 'primary',
          }}
          actionButton={{
            onClick: () => {
              closeAll();
              onClose?.();
            },
            label: t('dialogs.buttons.discard'),
            variant: 'solid',
            color: 'danger',
          }}
        />,
        { size: 'md' }
      );
    } else {
      onClose?.();
    }
  }, [isDirty, openModal, closeModal, closeAll, onClose, t]);

  // Submit handler
  const onSubmit = handleSubmit(async (data) => {
    if (currentStep !== BenefactorFormStep.Business) return;

    setIsLoading(true);
    try {
      // Format phone numbers from PhoneNumber component (react-phone-input-2 strips the + prefix)
      if (data.telephone) data.telephone = formatPhoneForApi(data.telephone);
      if (data.telephone_office) data.telephone_office = formatPhoneForApi(data.telephone_office);

      if (!benefactor) {
        const response = await benefactorApi.create(cleanObject(data));
        benefactorStore.addBenefactor(response.data);
        onClose
          ? onClose()
          : router.push(routes.fsManager.costCarriers.index);
        toast.success(t('operations.benefactor.createSuccess'));
      } else {
        const defaultValues = BenefactorDefaultValues(EditBenefactor);
        const updates = compareObjects(defaultValues, data as typeof defaultValues);
        const response = await benefactorApi.update(
          cleanObject(updates),
          benefactor.id
        );
        benefactorStore.updateBenefactor(response.data);
        await queryClient.invalidateQueries({
          queryKey: ['benefactor', benefactor.id],
        });
        toast.success(t('operations.benefactor.updateSuccess'));
        onClose
          ? onClose()
          : router.push(routes.fsManager.costCarriers.index);
      }
    } catch (error: any) {
      console.error(error);
      showError(
        error?.response?.data?.message ||
          error?.message ||
          t('operations.benefactor.createError'),
        { title: t('error') }
      );
    } finally {
      setIsLoading(false);
    }
  });

  // Step validation
  const validateCurrentStep = useCallback(async (): Promise<boolean> => {
    const stepValidations: Record<
      BenefactorFormStep,
      () => Promise<boolean>
    > = {
      [BenefactorFormStep.General]: () =>
        trigger(['branch_ids', 'payment_method_ids', 'name', 'email']),
      [BenefactorFormStep.Address]: () =>
        trigger(['telephone', 'address', 'postcode', 'city']),
      [BenefactorFormStep.Business]: () => Promise.resolve(true),
    };

    return stepValidations[currentStep]();
  }, [trigger, currentStep]);

  // Navigation
  const goToStep = useCallback(
    (step: BenefactorFormStep) => {
      setDirection(step > currentStep ? 'forward' : 'backward');
      setCurrentStep(step);
    },
    [currentStep]
  );

  const handleNext = useCallback(async () => {
    const isValid = await validateCurrentStep();
    if (!isValid) return;

    if (currentStep < BenefactorFormStep.Business) {
      setDirection('forward');
      setCurrentStep((prev) => (prev + 1) as BenefactorFormStep);
    }
  }, [validateCurrentStep, currentStep]);

  const handleBack = () => {
    if (currentStep > BenefactorFormStep.General) {
      setDirection('backward');
      setCurrentStep((prev) => (prev - 1) as BenefactorFormStep);
    }
  };

  // Animation variants are defined at module level (see slideVariants below)

  // Loading state
  if (isLoadingUtils) {
    return (
      <div className="flex min-h-[500px] items-center justify-center">
        <div className="flex flex-col items-center justify-center text-center">
          <LoadingSpinner />
          <p className="mt-4 text-sm text-gray-500">
            {t('loading')}
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (isUtilsError) {
    return (
      <div className="flex min-h-[500px] items-center justify-center">
        <FetchingError />
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={onSubmit}
        className="flex max-h-[85vh] flex-col overflow-hidden"
      >
        {/* Header with title and close button */}
        <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-200 px-1 pb-4">
          <h3 className="text-xl font-semibold text-gray-900">
            {!benefactor
              ? t('operations.benefactor.create')
              : t('operations.benefactor.edit')}
          </h3>
          {onClose && (
            <button
              type="button"
              onClick={handleClose}
              className="rounded-full p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
            >
              <PiX className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Progress Indicator */}
        <div className="flex-shrink-0 px-6 pb-4 pt-6">
          <div className="relative">
            {/* Progress Line */}
            <div className="absolute left-0 top-5 h-0.5 w-full bg-gray-200">
              <div
                className="h-full bg-primary transition-all duration-500"
                style={{
                  width: `${
                    (currentStep / (BENEFACTOR_STEPS.length - 1)) * 100
                  }%`,
                }}
              />
            </div>

            {/* Step Indicators */}
            <div className="relative flex justify-between">
              {BENEFACTOR_STEPS.map((step, index) => {
                const Icon = STEP_ICONS[index];
                const isActive = currentStep === step.id;
                const isCompleted = currentStep > step.id;

                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => goToStep(step.id as BenefactorFormStep)}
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
                        isActive && 'border-primary bg-primary text-gray-0',
                        isCompleted && 'border-primary bg-primary text-gray-0',
                        !isActive &&
                          !isCompleted &&
                          'border-gray-300 bg-gray-50 text-gray-400'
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
                      {t(`forms.benefactorSteps.${STEP_LABEL_KEYS[index]}`)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Step Content - Scrollable */}
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-1 py-4">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentStep}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="flex flex-1 flex-col"
            >
              {currentStep === BenefactorFormStep.General && (
                <StepGeneral
                  branchOptions={formUtils?.branchOption ?? []}
                  paymentOptions={formUtils?.paymentOption ?? []}
                />
              )}
              {currentStep === BenefactorFormStep.Address && <StepAddress />}
              {currentStep === BenefactorFormStep.Business && <StepBusiness />}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="flex flex-shrink-0 items-center justify-between border-t border-gray-200 pt-4">
          <div>
            {onClose && currentStep === BenefactorFormStep.General && (
              <Button
                color="primary"
                type="button"
                variant="outline"
                onClick={handleClose}
              >
                {t('dialogs.buttons.cancel')}
              </Button>
            )}
            {currentStep > BenefactorFormStep.General && (
              <Button
                color="primary"
                type="button"
                variant="outline"
                onClick={handleBack}
                disabled={isLoading || isSubmitting}
              >
                <PiCaretLeft className="mr-2 h-4 w-4" />
                {t('forms.benefactorWizard.back')}
              </Button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">
              {currentStep + 1} / {BENEFACTOR_STEPS.length}
            </span>

            {currentStep < BenefactorFormStep.Business ? (
              <Button
                color="primary"
                type="button"
                onClick={handleNext}
              >
                {t('forms.benefactorWizard.next')}
                <PiCaretRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button
                color="primary"
                type="button"
                onClick={onSubmit}
                disabled={
                  isLoading ||
                  isSubmitting ||
                  (isEditMode && !isDirty)
                }
              >
                {isLoading || isSubmitting ? (
                  <>
                    <PiSpinner className="mr-2 h-4 w-4 animate-spin" />
                    {t('forms.benefactorWizard.saving')}
                  </>
                ) : (
                  <>
                    <PiCheckCircle className="mr-2 h-4 w-4" />
                    {isEditMode
                      ? t('forms.benefactorWizard.update')
                      : t('forms.benefactorWizard.save')}
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </form>
    </FormProvider>
  );
};

export default BenefactorContainerView;
