'use client';

import { useState, useRef, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslations } from 'next-intl';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { PiCheckCircle, PiPackage, PiCurrencyEur, PiX } from 'react-icons/pi';
import { Title, Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ActionIcon } from '@/components/ui/action-icon';
import Select from '@/components/ui/select-dropdown';
import MoneyInput from '@/components/ui/money-input';
import cn from '@/utils/class-names';
import SimpleBar from 'simplebar-react';
import {
  useCreateProduct,
  useUpdateProduct,
  useProductCategories,
} from '@/hooks/api/use-products';
import {
  ProductType,
  ProductStatus,
  type Product,
} from '@/data/api/helper/standalone/product-data';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useStackedModal } from '../../modal-views/modal-stack';

// Product type enum for zod
const ProductTypeEnum = z.enum(['SERVICE', 'PRODUCT']);

// Product status enum for zod
const ProductStatusEnum = z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']);

// Schema factory for product creation with i18n support
const createProductSchema = (
  t: (key: string, params?: Record<string, unknown>) => string
) =>
  z.object({
    name: z.string().min(1, { message: t('validation.required') }),
    unit_price: z.coerce
      .number({ invalid_type_error: t('validation.invalidNumber') })
      .min(0, { message: t('validation.minValue', { min: 0 }) }),
    product_type: ProductTypeEnum.default('SERVICE'),
    tax_rate: z.coerce
      .number({ invalid_type_error: t('validation.invalidNumber') })
      .min(0, { message: t('validation.minValue', { min: 0 }) })
      .max(1, { message: t('validation.maxValue', { max: 1 }) })
      .default(0.19),
    description: z.string().optional(),
    sku: z.string().optional(),
    unit: z.string().optional(),
    category_id: z.string().optional(),
    status: ProductStatusEnum.default('ACTIVE'),
  });

type CreateProductInput = z.infer<ReturnType<typeof createProductSchema>>;

type WizardStep = 'basic' | 'pricing' | 'review';

// Steps configuration
const STEPS: {
  id: WizardStep;
  icon: React.ElementType;
  labelKey: string;
}[] = [
  { id: 'basic', icon: PiPackage, labelKey: 'basicInfo' },
  { id: 'pricing', icon: PiCurrencyEur, labelKey: 'pricing' },
  { id: 'review', icon: PiCheckCircle, labelKey: 'review' },
];

interface ProductWizardModalProps {
  businessId: string;
  product?: Product; // If provided, edit mode
  onSuccess?: (product?: Product) => void;
}

export default function CreateProductModal({
  businessId,
  product,
  onSuccess,
}: ProductWizardModalProps) {
  const { closeModal } = useStackedModal();
  const { showError } = useFeedbackModal();
  const t = useTranslations('standalone-invoice');
  const tForms = useTranslations('forms');

  const isEditMode = !!product;

  const [currentStep, setCurrentStep] = useState<WizardStep>('basic');
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const [isAnimating, setIsAnimating] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  // Fetch categories
  const { data: categoriesData } = useProductCategories(businessId);
  const categories = categoriesData?.categories || [];

  // Create schema with translations
  const schema = createProductSchema((key, params) =>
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
  } = useForm<CreateProductInput>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: {
      name: product?.name || '',
      unit_price: product?.unit_price || 0,
      product_type: product?.product_type || 'SERVICE',
      tax_rate: product?.tax_rate ?? 0.19,
      description: product?.description || '',
      sku: product?.sku || '',
      unit: product?.unit || '',
      category_id: product?.category_id || '',
      status: product?.status ?? 'ACTIVE',
    },
  });

  // Watch required fields for current step validation
  const name = watch('name');
  const unitPrice = watch('unit_price');
  const taxRate = watch('tax_rate');
  const productType = watch('product_type');
  const description = watch('description');
  const sku = watch('sku');
  const unit = watch('unit');
  const categoryId = watch('category_id');
  const status = watch('status');

  // Check if a specific step has required fields filled
  const isStepValid = (stepId: WizardStep): boolean => {
    if (stepId === 'basic') {
      return (name ?? '').trim().length > 0;
    }
    if (stepId === 'pricing') {
      return (
        unitPrice !== undefined &&
        unitPrice >= 0 &&
        taxRate !== undefined &&
        taxRate >= 0 &&
        taxRate <= 1
      );
    }
    return true;
  };

  // Check if current step has required fields filled
  const isCurrentStepValid = useMemo(() => {
    return isStepValid(currentStep);
  }, [currentStep, name, unitPrice, taxRate]);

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

  const createProductMutation = useCreateProduct();
  const updateProductMutation = useUpdateProduct();

  const isSubmitting =
    createProductMutation.isPending || updateProductMutation.isPending;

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
    let fieldsToValidate: (keyof CreateProductInput)[] = [];

    if (currentStep === 'basic') {
      fieldsToValidate = ['name', 'product_type', 'description', 'sku'];
    } else if (currentStep === 'pricing') {
      fieldsToValidate = ['unit_price', 'tax_rate', 'unit'];
    }

    const isStepValidResult = await trigger(fieldsToValidate);

    if (isStepValidResult) {
      if (currentStep === 'basic') {
        animateTransition('pricing', 'forward');
      } else if (currentStep === 'pricing') {
        animateTransition('review', 'forward');
      }
    }
  };

  const handleBack = () => {
    if (currentStep === 'pricing') {
      animateTransition('basic', 'backward');
    } else if (currentStep === 'review') {
      animateTransition('pricing', 'backward');
    }
  };

  const onSubmit = async (data: CreateProductInput) => {
    try {
      let response;
      if (isEditMode && product) {
        // Update includes status
        const updateData = {
          business_id: businessId,
          name: data.name,
          product_type: data.product_type as ProductType,
          unit_price: data.unit_price,
          tax_rate: data.tax_rate,
          description: data.description || undefined,
          sku: data.sku || undefined,
          unit: data.unit || undefined,
          category_id: data.category_id || undefined,
          status: data.status as ProductStatus,
        };
        response = await updateProductMutation.mutateAsync({
          productId: product.id,
          data: updateData,
        });
      } else {
        // Create does NOT include status
        const createData = {
          business_id: businessId,
          name: data.name,
          product_type: data.product_type as ProductType,
          unit_price: data.unit_price,
          tax_rate: data.tax_rate,
          description: data.description || undefined,
          sku: data.sku || undefined,
          unit: data.unit || undefined,
          category_id: data.category_id || undefined,
        };
        response = await createProductMutation.mutateAsync(createData);
      }

      const successMessage =
        response?.message ||
        (isEditMode
          ? t('product.success.updated')
          : t('product.success.created'));

      toast.success(successMessage);
      // Pass the created/updated product back to the parent
      const createdProduct = response?.data as Product | undefined;
      onSuccess?.(createdProduct);
      closeModal();
    } catch (error) {
      let errorMessage: string;
      if (error instanceof AxiosError) {
        errorMessage =
          error.response?.data?.message ||
          (isEditMode
            ? t('product.errors.updateFailed')
            : t('product.errors.createFailed'));
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else {
        errorMessage = isEditMode
          ? t('product.errors.updateFailed')
          : t('product.errors.createFailed');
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
        return t('product.wizard.basicDescription');
      case 'pricing':
        return t('product.wizard.pricingDescription');
      case 'review':
        return t('product.wizard.reviewDescription');
      default:
        return '';
    }
  };

  // Product type options
  const productTypeOptions = [
    { value: 'SERVICE', name: t('product.types.SERVICE') },
    { value: 'PRODUCT', name: t('product.types.PRODUCT') },
  ];

  // Tax rate options (values are decimals, e.g., 0.19 = 19%)
  const taxRateOptions = [
    { value: 0, name: '0% (Steuerfrei)' },
    { value: 0.07, name: '7% (Ermäßigt)' },
    { value: 0.19, name: '19% (Standard)' },
  ];

  // Category options
  const categoryOptions = categories.map((cat) => ({
    value: cat.id,
    name: cat.name,
  }));

  // Status options
  const statusOptions = [
    { value: 'ACTIVE', name: t('product.status.ACTIVE') },
    { value: 'INACTIVE', name: t('product.status.INACTIVE') },
    { value: 'ARCHIVED', name: t('product.status.ARCHIVED') },
  ];

  const isFirstStep = currentStep === 'basic';

  return (
    <div className="m-auto w-full">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <Title as="h3" className="text-lg font-semibold">
            {isEditMode ? t('product.edit') : t('product.create')}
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
                      isActiveStep && 'scale-110 bg-primary text-gray-0',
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
                    {t(`product.wizard.${step.labelKey}`)}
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
            ref={contentRef}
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
                  label={`${t('product.name')} *`}
                  placeholder={tForms('placeholders.productName')}
                  {...register('name')}
                  error={errors.name?.message}
                />

                <Controller
                  name="product_type"
                  control={control}
                  render={({ field }) => (
                    <Select
                      color="primary"
                      label={`${t('product.type')} (${tForms('optional')})`}
                      name="product_type"
                      options={productTypeOptions}
                      value={field.value}
                      onChange={(val) => field.onChange(val)}
                      returnType="string"
                      placeholder={tForms('placeholders.selectType')}
                    />
                  )}
                />

                <Input
                  color="primary"
                  label={`${t('product.sku')} (${tForms('optional')})`}
                  placeholder={tForms('placeholders.sku')}
                  {...register('sku')}
                  error={errors.sku?.message}
                />

                <Controller
                  name="category_id"
                  control={control}
                  render={({ field }) => (
                    <Select
                      color="primary"
                      label={`${t('product.category')} (${tForms('optional')})`}
                      name="category_id"
                      options={categoryOptions}
                      value={field.value || ''}
                      onChange={(val) => field.onChange(val || undefined)}
                      returnType="string"
                      placeholder={tForms('placeholders.selectCategory')}
                    />
                  )}
                />

                <Textarea
                  color="primary"
                  label={`${t('product.description')} (${tForms('optional')})`}
                  placeholder={tForms('placeholders.description')}
                  {...register('description')}
                  error={errors.description?.message}
                  rows={3}
                />
              </div>
            )}

            {/* Pricing Step */}
            {currentStep === 'pricing' && (
              <div className="flex flex-col gap-4">
                <Controller
                  name="unit_price"
                  control={control}
                  render={({ field }) => (
                    <MoneyInput
                      label={`${t('product.unitPrice')} *`}
                      value={field.value ?? 0}
                      onValueChange={(value) => {
                        // Ensure we always pass a valid number to the form
                        const numValue =
                          typeof value === 'number' && !isNaN(value)
                            ? value
                            : 0;
                        field.onChange(numValue);
                      }}
                      isRequired
                      errorMessage={errors.unit_price?.message}
                    />
                  )}
                />

                <Controller
                  name="tax_rate"
                  control={control}
                  render={({ field }) => (
                    <Select
                      label={`${t('product.taxRate')} (${tForms('optional')})`}
                      name="tax_rate"
                      options={taxRateOptions}
                      value={field.value}
                      onChange={(val) =>
                        field.onChange(typeof val === 'number' ? val : 0.19)
                      }
                      returnType="number"
                      placeholder={tForms('placeholders.selectTaxRate')}
                    />
                  )}
                />

                <Input
                  color="primary"
                  label={`${t('product.unit')} (${tForms('optional')})`}
                  placeholder={tForms('placeholders.unit')}
                  {...register('unit')}
                  error={errors.unit?.message}
                />

                {/* Only show status field when editing */}
                {isEditMode && (
                  <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                      <Select
                        label={`${t('status')} (${tForms('optional')})`}
                        name="status"
                        options={statusOptions}
                        value={field.value}
                        onChange={(val) => field.onChange(val)}
                        returnType="string"
                        placeholder={tForms('placeholders.selectStatus')}
                      />
                    )}
                  />
                )}
              </div>
            )}

            {/* Review Step */}
            {currentStep === 'review' && (
              <div className="space-y-4">
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                  <Title as="h5" className="mb-4 text-base font-medium">
                    {t('product.wizard.basicInfo')}
                  </Title>
                  <div className="grid grid-cols-2 gap-4">
                    <ReviewItem label={t('product.name')} value={name} />
                    <ReviewItem
                      label={t('product.type')}
                      value={t(`product.types.${productType}`)}
                    />
                    <ReviewItem label={t('product.sku')} value={sku || '-'} />
                    <ReviewItem
                      label={t('product.category')}
                      value={
                        categories.find((c) => c.id === categoryId)?.name || '-'
                      }
                    />
                  </div>
                  {description && (
                    <div className="mt-4">
                      <ReviewItem
                        label={t('product.description')}
                        value={description}
                      />
                    </div>
                  )}
                </div>

                <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                  <Title as="h5" className="mb-4 text-base font-medium">
                    {t('product.wizard.pricing')}
                  </Title>
                  <div className="grid grid-cols-2 gap-4">
                    <ReviewItem
                      label={t('product.unitPrice')}
                      value={`${Number(unitPrice || 0).toFixed(2)} EUR`}
                    />
                    <ReviewItem
                      label={t('product.taxRate')}
                      value={`${Math.round(Number(taxRate || 0) * 100)}%`}
                    />
                    <ReviewItem label={t('product.unit')} value={unit || '-'} />
                    {isEditMode && (
                      <ReviewItem
                        label={t('status')}
                        value={t(`product.status.${status}`)}
                      />
                    )}
                  </div>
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
                {isEditMode ? tForms('save') : t('product.create')}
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
