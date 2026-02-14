'use client';

import { useState, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslations } from 'next-intl';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { PiCheckCircle, PiFolders, PiInfo, PiX } from 'react-icons/pi';
import { Title, Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ActionIcon } from '@/components/ui/action-icon';
import MultiSelect from '@/components/ui/multi-select';
import cn from '@/utils/class-names';
import SimpleBar from 'simplebar-react';
import {
  useCreateCategory,
  useUpdateCategory,
  useProductCategories,
} from '@/hooks/api/use-products';
import { type ProductCategory } from '@/data/api/helper/standalone/product-data';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useStackedModal } from '../../modal-views/modal-stack';

// Schema factory for category creation with i18n support
const createCategorySchema = (
  t: (key: string, params?: Record<string, unknown>) => string
) =>
  z.object({
    name: z.string().min(1, { message: t('validation.required') }),
    description: z.string().optional(),
    parent_id: z.string().optional(),
  });

type CreateCategoryInput = z.infer<ReturnType<typeof createCategorySchema>>;

type WizardStep = 'basic' | 'review';

// Steps configuration
const STEPS: {
  id: WizardStep;
  icon: React.ElementType;
  labelKey: string;
}[] = [
  { id: 'basic', icon: PiFolders, labelKey: 'basicInfo' },
  { id: 'review', icon: PiCheckCircle, labelKey: 'review' },
];

interface CategoryWizardModalProps {
  businessId: string;
  category?: ProductCategory; // If provided, edit mode
  onSuccess?: () => void;
}

export default function CreateCategoryModal({
  businessId,
  category,
  onSuccess,
}: CategoryWizardModalProps) {
  const { closeModal } = useStackedModal();
  const { showError } = useFeedbackModal();
  const t = useTranslations('standalone-invoice');
  const tForms = useTranslations('forms');

  const isEditMode = !!category;

  const [currentStep, setCurrentStep] = useState<WizardStep>('basic');
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const [isAnimating, setIsAnimating] = useState(false);

  // Fetch categories for parent selection
  const { data: categoriesData } = useProductCategories(businessId);
  const categories = categoriesData?.categories || [];

  // Filter out current category from parent options (can't be own parent)
  const parentOptions = useMemo(() => {
    return categories
      .filter((cat) => !category || cat.id !== category.id)
      .map((cat) => ({
        value: cat.id,
        name: cat.name,
      }));
  }, [categories, category]);

  // Create schema with translations
  const schema = createCategorySchema((key, params) =>
    tForms(
      key as any,
      params as Record<string, string | number | Date> | undefined
    )
  );

  const {
    register,
    control,
    handleSubmit,
    trigger,
    watch,
    formState: { errors, isValid, isDirty },
  } = useForm<CreateCategoryInput>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: {
      name: category?.name || '',
      description: category?.description || '',
      parent_id: category?.parent_id || '',
    },
  });

  // Watch fields for validation and review
  const name = watch('name');
  const description = watch('description');
  const parentId = watch('parent_id');

  // Check if a specific step has required fields filled
  const isStepValid = (stepId: WizardStep): boolean => {
    if (stepId === 'basic') {
      return (name ?? '').trim().length > 0;
    }
    return true;
  };

  // Check if current step has required fields filled
  const isCurrentStepValid = useMemo(() => {
    return isStepValid(currentStep);
  }, [currentStep, name]);

  // Check if we can navigate to a target step
  const canNavigateToStep = (targetStepIndex: number): boolean => {
    const targetStep = STEPS[targetStepIndex];
    if (!targetStep) return false;

    // Can always go backward
    if (targetStepIndex < currentStepIndex) return true;

    // For forward navigation, check if all previous steps are valid
    for (let i = 0; i <= targetStepIndex; i++) {
      if (i < targetStepIndex && !isStepValid(STEPS[i].id)) {
        return false;
      }
    }
    return true;
  };

  // Handle step click navigation
  const handleStepClick = (stepIndex: number) => {
    const targetStep = STEPS[stepIndex];
    if (!targetStep || stepIndex === currentStepIndex) return;

    // Going backward is always allowed
    if (stepIndex < currentStepIndex) {
      animateTransition(targetStep.id, 'backward');
      return;
    }

    // Going forward requires all previous steps to be valid
    if (canNavigateToStep(stepIndex)) {
      animateTransition(targetStep.id, 'forward');
    }
  };

  const createCategoryMutation = useCreateCategory();
  const updateCategoryMutation = useUpdateCategory();

  const isSubmitting =
    createCategoryMutation.isPending || updateCategoryMutation.isPending;

  const currentStepIndex = STEPS.findIndex((s) => s.id === currentStep);

  const animateTransition = (
    newStep: WizardStep,
    newDirection: 'forward' | 'backward'
  ) => {
    setDirection(newDirection);
    setIsAnimating(true);

    setTimeout(() => {
      setCurrentStep(newStep);
      setTimeout(() => {
        setIsAnimating(false);
      }, 300);
    }, 150);
  };

  const handleNext = async () => {
    const fieldsToValidate: (keyof CreateCategoryInput)[] = [
      'name',
      'description',
      'parent_id',
    ];

    const isStepValidResult = await trigger(fieldsToValidate);

    if (isStepValidResult) {
      animateTransition('review', 'forward');
    }
  };

  const handleBack = () => {
    if (currentStep === 'review') {
      animateTransition('basic', 'backward');
    }
  };

  const onSubmit = async (data: CreateCategoryInput) => {
    try {
      let response;
      if (isEditMode && category) {
        response = await updateCategoryMutation.mutateAsync({
          categoryId: category.id,
          data: {
            business_id: businessId,
            name: data.name,
            description: data.description || undefined,
            parent_id: data.parent_id || undefined,
          },
        });
      } else {
        response = await createCategoryMutation.mutateAsync({
          business_id: businessId,
          name: data.name,
          description: data.description || undefined,
          parent_id: data.parent_id || undefined,
        });
      }

      const successMessage =
        response?.message ||
        (isEditMode
          ? t('category.success.updated')
          : t('category.success.created'));

      toast.success(successMessage);
      onSuccess?.();
      closeModal();
    } catch (error) {
      let errorMessage: string;
      if (error instanceof AxiosError) {
        errorMessage =
          error.response?.data?.message ||
          (isEditMode
            ? t('category.errors.updateFailed')
            : t('category.errors.createFailed'));
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else {
        errorMessage = isEditMode
          ? t('category.errors.updateFailed')
          : t('category.errors.createFailed');
      }

      showError(errorMessage, {
        title: t('error'),
        primaryButtonText: tForms('close'),
      });
    }
  };

  const getStepDescription = () => {
    switch (currentStep) {
      case 'basic':
        return t('category.wizard.basicDescription');
      case 'review':
        return t('category.wizard.reviewDescription');
      default:
        return '';
    }
  };

  const isFirstStep = currentStep === 'basic';

  return (
    <div className="m-auto w-full">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <Title as="h3" className="text-lg font-semibold">
            {isEditMode ? t('category.edit') : t('category.create')}
          </Title>
          <Text className="mt-1 text-sm text-gray-500">
            {getStepDescription()}
          </Text>
        </div>
        <ActionIcon
          size="sm"
          variant="text"
          onClick={closeModal}
          className="text-gray-500 hover:text-gray-700"
        >
          <PiX className="h-5 w-5" />
        </ActionIcon>
      </div>

      {/* Step Indicator */}
      <div className="mb-6 border-b border-gray-200 pb-4">
        <div className="flex items-center justify-between">
          {STEPS.map((step, index) => {
            const StepIcon = step.icon;
            const isActiveStep = step.id === currentStep;
            const isCompleted = index < currentStepIndex;
            const canClick =
              index !== currentStepIndex &&
              (index < currentStepIndex || canNavigateToStep(index));

            return (
              <div key={step.id} className="flex flex-1 items-center">
                <button
                  type="button"
                  onClick={() => handleStepClick(index)}
                  disabled={!canClick}
                  className={cn(
                    'flex items-center space-x-2 rounded-lg px-3 py-2 transition-all',
                    isActiveStep && 'bg-primary/10',
                    isCompleted && 'text-green-600',
                    canClick && 'cursor-pointer hover:bg-gray-100',
                    !canClick &&
                      !isActiveStep &&
                      'cursor-not-allowed opacity-60'
                  )}
                >
                  <span
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-all duration-300',
                      isActiveStep && 'scale-110 bg-primary text-white',
                      isCompleted && 'bg-green-100 text-green-600',
                      !isActiveStep &&
                        !isCompleted &&
                        'bg-gray-100 text-gray-500'
                    )}
                  >
                    {isCompleted ? (
                      <PiCheckCircle className="animate-in zoom-in-50 h-5 w-5 duration-200" />
                    ) : (
                      <StepIcon className="h-5 w-5" />
                    )}
                  </span>
                  <span
                    className={cn(
                      'hidden text-sm font-medium sm:block',
                      isActiveStep && 'text-primary',
                      isCompleted && 'text-green-600',
                      !isActiveStep && !isCompleted && 'text-gray-500'
                    )}
                  >
                    {t(`category.wizard.${step.labelKey}`)}
                  </span>
                </button>
                {index < STEPS.length - 1 && (
                  <div
                    className={cn(
                      'mx-2 h-0.5 flex-1 transition-colors duration-500',
                      isCompleted ? 'bg-green-300' : 'bg-gray-200'
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Form Content */}
      <form onSubmit={handleSubmit(onSubmit)}>
        <SimpleBar className="max-h-[50vh]">
          <div
            className={cn(
              'px-1 transition-all duration-300 ease-out',
              isAnimating &&
                direction === 'forward' &&
                'translate-x-4 opacity-0',
              isAnimating &&
                direction === 'backward' &&
                '-translate-x-4 opacity-0',
              !isAnimating && 'translate-x-0 opacity-100'
            )}
          >
            {/* Basic Info Step */}
            {currentStep === 'basic' && (
              <div className="flex flex-col gap-4">
                <Input
                  color="primary"
                  label={`${t('category.name')} *`}
                  placeholder={tForms('placeholders.categoryName')}
                  {...register('name')}
                  error={errors.name?.message}
                />

                <Controller
                  name="parent_id"
                  control={control}
                  render={({ field }) => (
                    <MultiSelect
                      label={`${t('category.parent')} (${tForms('optional')})`}
                      options={parentOptions}
                      value={field.value ? [field.value] : []}
                      onChange={(val) => field.onChange(val[0] || undefined)}
                      placeholder={tForms('placeholders.selectParentCategory')}
                      searchable
                      clearable
                      multiple={false}
                      color="primary"
                      dropdownClassName="z-[99999]"
                    />
                  )}
                />

                <Textarea
                  color="primary"
                  label={`${t('category.description')} (${tForms('optional')})`}
                  placeholder={tForms('placeholders.description')}
                  {...register('description')}
                  error={errors.description?.message}
                  rows={3}
                />
              </div>
            )}

            {/* Review Step */}
            {currentStep === 'review' && (
              <div className="space-y-4">
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                  <Title as="h5" className="mb-4 text-base font-medium">
                    {t('category.wizard.basicInfo')}
                  </Title>
                  <div className="grid grid-cols-2 gap-4">
                    <ReviewItem label={t('category.name')} value={name} />
                    <ReviewItem
                      label={t('category.parent')}
                      value={
                        categories.find((c) => c.id === parentId)?.name || '-'
                      }
                    />
                  </div>
                  {description && (
                    <div className="mt-4">
                      <ReviewItem
                        label={t('category.description')}
                        value={description}
                      />
                    </div>
                  )}
                </div>

                <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3">
                  <PiInfo className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-600" />
                  <Text className="text-sm text-blue-700">
                    {t('category.wizard.reviewNote')}
                  </Text>
                </div>
              </div>
            )}
          </div>
        </SimpleBar>

        {/* Footer Buttons */}
        <div className="mt-6 flex items-center justify-between border-t border-gray-200 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={isFirstStep ? closeModal : handleBack}
          >
            {isFirstStep ? tForms('cancel') : tForms('back')}
          </Button>

          <div className="flex gap-3">
            {currentStep !== 'review' ? (
              <Button
                color="primary"
                type="button"
                onClick={handleNext}
                disabled={!isCurrentStepValid}
              >
                {tForms('next')}
              </Button>
            ) : (
              <Button
                color="primary"
                type="submit"
                isLoading={isSubmitting}
                disabled={!isValid || (isEditMode && !isDirty)}
              >
                {isEditMode ? tForms('save') : t('category.create')}
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

// Helper Components
function ReviewItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <Text className="text-xs text-gray-500">{label}</Text>
      <Text className="font-medium text-gray-900">{value}</Text>
    </div>
  );
}
