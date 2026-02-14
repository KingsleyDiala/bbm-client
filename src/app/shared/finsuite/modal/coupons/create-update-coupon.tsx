'use client';

import React from 'react';
import { Controller, SubmitHandler } from 'react-hook-form';
import { z } from 'zod';
import { Title } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import Select from '@/components/ui/select-dropdown';
import SwitchComponent from '@/components/ui/switch-component';
import { DatePicker } from '@/components/ui/datepicker';
import QuantityInput from '@/components/ui/quantity-input';
import cn from '@/utils/class-names';
import { useTranslations } from 'next-intl';
import {
  TCoupon,
  DiscountType,
  CoverageCategory,
} from '@/data/api/helper/fahrschule/credit-transaction-data';
import { useCreateCoupon, useUpdateCoupon } from '@/hooks/api/use-coupons';

// ============================================================================
// VALIDATION SCHEMA
// ============================================================================

const couponSchema = z.object({
  code: z
    .string()
    .min(3, 'Min. 3 Zeichen')
    .max(20, 'Max. 20 Zeichen')
    .regex(/^[A-Za-z0-9]+$/, 'Nur Buchstaben und Zahlen'),
  name: z.string().min(1, 'Name ist erforderlich'),
  description: z.string().optional(),
  discount_type: z.nativeEnum(DiscountType),
  discount_value: z.coerce.number().positive('Muss größer als 0 sein'),
  min_purchase_amount: z.coerce.number().min(0).optional().or(z.literal('')),
  max_discount_amount: z.coerce.number().min(0).optional().or(z.literal('')),
  max_uses: z.number().int().min(0).optional(),
  max_uses_per_student: z.number().int().min(0).optional(),
  applicable_categories: z.array(z.nativeEnum(CoverageCategory)).optional(),
  valid_from: z.date({ required_error: 'Datum ist erforderlich' }),
  valid_until: z.date().nullable().optional(),
  is_active: z.boolean(),
});

type CouponFormInput = z.infer<typeof couponSchema>;

// ============================================================================
// COMPONENT
// ============================================================================

interface CreateUpdateCouponProps {
  coupon?: TCoupon;
  onClose: () => void;
}

export default function CreateUpdateCoupon({
  coupon,
  onClose,
}: CreateUpdateCouponProps) {
  const t = useTranslations('creditTransactions');
  const tCommon = useTranslations('common');
  const isEdit = !!coupon;

  const createCoupon = useCreateCoupon();
  const updateCoupon = useUpdateCoupon();

  // Discount type options
  const discountTypeOptions = [
    {
      value: DiscountType.PERCENTAGE,
      name: t('coupons.discountTypes.PERCENTAGE'),
      label: t('coupons.discountTypes.PERCENTAGE'),
    },
    {
      value: DiscountType.FIXED_AMOUNT,
      name: t('coupons.discountTypes.FIXED_AMOUNT'),
      label: t('coupons.discountTypes.FIXED_AMOUNT'),
    },
  ];

  // Category options (exclude ALL)
  const categoryOptions = Object.values(CoverageCategory)
    .filter((cat) => cat !== CoverageCategory.ALL)
    .map((cat) => ({
      value: cat,
      name: t(`coupons.categories.${cat}`),
      label: t(`coupons.categories.${cat}`),
    }));

  const defaultValues: CouponFormInput = {
    code: coupon?.code ?? '',
    name: coupon?.name ?? '',
    description: coupon?.description ?? '',
    discount_type: coupon?.discount_type ?? DiscountType.PERCENTAGE,
    discount_value: coupon?.discount_value ?? 0,
    min_purchase_amount: coupon?.min_purchase_amount ?? '',
    max_discount_amount: coupon?.max_discount_amount ?? '',
    max_uses: coupon?.max_uses ?? 0,
    max_uses_per_student: coupon?.max_uses_per_student ?? 0,
    applicable_categories: coupon?.applicable_categories ?? [],
    valid_from: coupon?.valid_from ? new Date(coupon.valid_from) : new Date(),
    valid_until: coupon?.valid_until ? new Date(coupon.valid_until) : null,
    is_active: coupon?.is_active ?? true,
  };

  const onSubmit: SubmitHandler<CouponFormInput> = async (data) => {
    const payload: any = {
      code: data.code.toUpperCase(),
      name: data.name,
      discount_type: data.discount_type,
      discount_value: data.discount_value,
      valid_from: data.valid_from.toISOString(),
      is_active: data.is_active,
    };

    if (data.description) payload.description = data.description;
    if (data.min_purchase_amount && Number(data.min_purchase_amount) > 0) {
      payload.min_purchase_amount = Number(data.min_purchase_amount);
    }
    if (data.max_discount_amount && Number(data.max_discount_amount) > 0) {
      payload.max_discount_amount = Number(data.max_discount_amount);
    }
    if (data.max_uses !== undefined && data.max_uses > 0) {
      payload.max_uses = data.max_uses;
    }
    if (
      data.max_uses_per_student !== undefined &&
      data.max_uses_per_student > 0
    ) {
      payload.max_uses_per_student = data.max_uses_per_student;
    }
    if (
      data.applicable_categories &&
      data.applicable_categories.length > 0
    ) {
      payload.applicable_categories = data.applicable_categories;
    }
    if (data.valid_until) {
      payload.valid_until = data.valid_until.toISOString();
    }

    try {
      if (isEdit && coupon) {
        await updateCoupon.mutateAsync({ id: coupon.id, data: payload });
      } else {
        await createCoupon.mutateAsync(payload);
      }
      onClose();
    } catch {
      // Error is handled by the mutation's onError callback
    }
  };

  return (
    <div className="m-auto w-full">
      <Title as="h3" className="mb-6 text-lg">
        {isEdit ? t('coupons.form.editTitle') : t('coupons.form.createTitle')}
      </Title>

      <Form<CouponFormInput>
        onSubmit={onSubmit}
        validationSchema={couponSchema}
        defaultValues={defaultValues}
        useFormProps={{ mode: 'all' }}
      >
        {({
          register,
          control,
          watch,
          formState: { errors, isDirty, isValid, isSubmitting },
        }) => {
          const discountType = watch('discount_type');
          const canSubmit = Boolean(isDirty && isValid);

          return (
            <>
              <CouponForm
                register={register}
                control={control}
                errors={errors}
                watch={watch}
                discountType={discountType}
                isEdit={isEdit}
                discountTypeOptions={discountTypeOptions}
                categoryOptions={categoryOptions}
                t={t}
              />
              <div className="mt-8 flex justify-end gap-3">
                <Button
                  className="w-auto"
                  variant="flat"
                  onClick={onClose}
                  disabled={isSubmitting}
                >
                  {tCommon('cancel')}
                </Button>
                <Button
                  type="submit"
                  color="primary"
                  isLoading={isSubmitting}
                  disabled={!canSubmit}
                  className={cn('w-auto')}
                >
                  {isEdit ? tCommon('save') : t('coupons.form.create')}
                </Button>
              </div>
            </>
          );
        }}
      </Form>
    </div>
  );
}

// ============================================================================
// FORM FIELDS
// ============================================================================

function CouponForm({
  register,
  control,
  errors,
  watch,
  discountType,
  isEdit,
  discountTypeOptions,
  categoryOptions,
  t,
}: any) {
  return (
    <div className="grid grid-cols-1 gap-4 text-gray-700 @container sm:grid-cols-2">
      {/* Code */}
      <Input
        color="primary"
        autoComplete="off"
        label={t('coupons.form.code')}
        placeholder={t('coupons.form.codePlaceholder')}
        {...register('code')}
        error={errors?.code?.message}
        disabled={isEdit}
      />

      {/* Name */}
      <Input
        color="primary"
        autoComplete="off"
        label={t('coupons.form.name')}
        placeholder={t('coupons.form.namePlaceholder')}
        {...register('name')}
        error={errors?.name?.message}
      />

      {/* Description */}
      <Textarea
        color="primary"
        label={t('coupons.form.description')}
        placeholder={t('coupons.form.descriptionPlaceholder')}
        className="col-span-full"
        {...register('description')}
        error={errors?.description?.message}
        textareaClassName="min-h-[80px]"
      />

      {/* Discount Type */}
      <Controller
        name="discount_type"
        control={control}
        render={({ field: { onChange, value, onBlur } }) => (
          <Select
            name="discount_type"
            label={t('coupons.form.discountType')}
            placeholder={t('coupons.filters.selectDiscountType')}
            options={discountTypeOptions}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            errorMessage={errors?.discount_type?.message as string}
            returnType="string"
          />
        )}
      />

      {/* Discount Value */}
      <Input
        color="primary"
        label={t('coupons.form.discountValue')}
        type="number"
        step="0.01"
        min="0"
        suffix={discountType === DiscountType.PERCENTAGE ? '%' : '€'}
        {...register('discount_value')}
        error={errors?.discount_value?.message}
      />

      {/* Min Purchase Amount */}
      <Input
        color="primary"
        label={`${t('coupons.form.minPurchaseAmount')} (${t(
          'coupons.form.minPurchaseAmountHint'
        )})`}
        type="number"
        step="0.01"
        min="0"
        prefix="€"
        placeholder="0.00"
        {...register('min_purchase_amount')}
        error={errors?.min_purchase_amount?.message}
      />

      {/* Max Discount Amount (only for percentage) */}
      {discountType === DiscountType.PERCENTAGE ? (
        <Input
          color="primary"
          label={`${t('coupons.form.maxDiscountAmount')} (${t(
            'coupons.form.maxDiscountAmountHint'
          )})`}
          type="number"
          step="0.01"
          min="0"
          prefix="€"
          placeholder="0.00"
          {...register('max_discount_amount')}
          error={errors?.max_discount_amount?.message}
        />
      ) : (
        <div />
      )}

      {/* Max Uses */}
      <Controller
        name="max_uses"
        control={control}
        render={({ field: { onChange, value, onBlur } }) => (
          <QuantityInput
            name="max_uses"
            label={t('coupons.form.maxUses')}
            onChange={onChange}
            defaultValue={value || 0}
            onBlur={onBlur}
            minDecrement={0}
            error={errors?.max_uses?.message as string}
          />
        )}
      />

      {/* Max Uses Per Student */}
      <Controller
        name="max_uses_per_student"
        control={control}
        render={({ field: { onChange, value, onBlur } }) => (
          <QuantityInput
            name="max_uses_per_student"
            label={t('coupons.form.maxUsesPerStudent')}
            onChange={onChange}
            defaultValue={value || 0}
            onBlur={onBlur}
            minDecrement={0}
            error={errors?.max_uses_per_student?.message as string}
          />
        )}
      />

      {/* Applicable Categories */}
      <Controller
        name="applicable_categories"
        control={control}
        render={({ field: { onChange, value, onBlur } }) => (
          <Select
            name="applicable_categories"
            label={t('coupons.form.applicableCategories')}
            placeholder={t('coupons.form.applicableCategoriesHint')}
            options={categoryOptions}
            value={value ?? []}
            onChange={onChange}
            onBlur={onBlur}
            withCheckBox
            withChips
            selectionMode="multiple"
            className="col-span-full"
          />
        )}
      />

      {/* Valid From */}
      <Controller
        name="valid_from"
        control={control}
        render={({ field: { value, onChange } }) => (
          <DatePicker
            selected={value}
            onChange={(date: Date | null) => onChange(date)}
            dateFormat="dd.MM.yyyy"
            placeholderText={t('coupons.form.validFrom')}
            inputProps={{
              color: 'primary',
              label: t('coupons.form.validFrom'),
              error: errors?.valid_from?.message,
            }}
          />
        )}
      />

      {/* Valid Until */}
      <Controller
        name="valid_until"
        control={control}
        render={({ field: { value, onChange } }) => (
          <DatePicker
            selected={value}
            onChange={(date: Date | null) => onChange(date)}
            dateFormat="dd.MM.yyyy"
            minDate={watch('valid_from') || undefined}
            placeholderText={t('coupons.form.validUntilHint')}
            inputProps={{
              color: 'primary',
              label: t('coupons.form.validUntil'),
              error: errors?.valid_until?.message,
              clearable: true,
              onClear: () => onChange(null),
            }}
          />
        )}
      />

      {/* Is Active */}
      <Controller
        name="is_active"
        control={control}
        render={({ field: { value, onChange, onBlur } }) => (
          <SwitchComponent
            name="is_active"
            isSelected={value}
            onValueChange={onChange}
            onBlur={onBlur}
            className="col-span-full mt-1"
          >
            <p className="text-[0.9rem]">{t('coupons.form.isActive')}</p>
          </SwitchComponent>
        )}
      />
    </div>
  );
}
