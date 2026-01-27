'use client';

import { useFormContext, Controller } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import { RadioGroup } from '@/components/ui/radio-group';
import { AdvancedRadio } from '@/components/ui/advanced-radio';
import { PiUser, PiBuildings } from 'react-icons/pi';
import type { CreateCustomerInput } from '@/utils/validators/create-customer.schema';

// Helper to create label with required indicator
const RequiredLabel = ({ children }: { children: React.ReactNode }) => (
  <span>
    {children} <span className="text-red-500">*</span>
  </span>
);

// Helper to create label with optional indicator
const OptionalLabel = ({
  children,
  optionalText,
}: {
  children: React.ReactNode;
  optionalText: string;
}) => (
  <span>
    {children}{' '}
    <span className="text-xs font-normal text-gray-400">({optionalText})</span>
  </span>
);

export default function CustomerBasicInfoStep() {
  const t = useTranslations('standalone-invoice');
  const tForms = useTranslations('forms');
  const {
    register,
    control,
    watch,
    formState: { errors },
  } = useFormContext<CreateCustomerInput>();

  const customerType = watch('customer_type');
  const optionalText = tForms('optional');

  return (
    <div className="space-y-6">
      {/* Customer Type Selection */}
      <div>
        <label className="mb-3 block text-sm font-medium text-gray-900">
          {t('customer.type')}
        </label>
        <Controller
          name="customer_type"
          control={control}
          render={({ field: { value, onChange } }) => (
            <RadioGroup
              color="primary"
              value={value}
              setValue={onChange}
              className="grid grid-cols-2 gap-4"
            >
              <AdvancedRadio
                name="customer_type"
                value="INDIVIDUAL"
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-4 hover:border-primary"
                inputClassName="[&:checked~span]:ring-1 [&:checked~span]:ring-primary [&:checked~span]:border-primary"
              >
                <PiUser className="h-6 w-6 text-gray-500" />
                <div>
                  <p className="font-medium text-gray-900">
                    {t('customer.types.INDIVIDUAL')}
                  </p>
                </div>
              </AdvancedRadio>
              <AdvancedRadio
                name="customer_type"
                value="COMPANY"
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-4 hover:border-primary"
                inputClassName="[&:checked~span]:ring-1 [&:checked~span]:ring-primary [&:checked~span]:border-primary"
              >
                <PiBuildings className="h-6 w-6 text-gray-500" />
                <div>
                  <p className="font-medium text-gray-900">
                    {t('customer.types.COMPANY')}
                  </p>
                </div>
              </AdvancedRadio>
            </RadioGroup>
          )}
        />
      </div>

      {/* Display Name */}
      <Input
        color="primary"
        type="text"
        label={<RequiredLabel>{t('customer.displayName')}</RequiredLabel>}
        placeholder={t('customer.displayName')}
        labelClassName="text-sm font-medium text-gray-900"
        {...register('display_name')}
        error={errors?.display_name?.message}
      />

      {/* Company Name (only for COMPANY type) */}
      {customerType === 'COMPANY' && (
        <Input
          color="primary"
          type="text"
          label={
            <OptionalLabel optionalText={optionalText}>
              {t('customer.companyName')}
            </OptionalLabel>
          }
          placeholder={t('customer.companyName')}
          labelClassName="text-sm font-medium text-gray-900"
          {...register('company_name')}
          error={errors?.company_name?.message}
        />
      )}

      {/* Name Fields */}
      <div className="grid grid-cols-2 gap-4">
        <Input
          color="primary"
          type="text"
          label={
            <OptionalLabel optionalText={optionalText}>
              {t('customer.firstName')}
            </OptionalLabel>
          }
          placeholder={t('customer.firstName')}
          labelClassName="text-sm font-medium text-gray-900"
          {...register('first_name')}
          error={errors?.first_name?.message}
        />
        <Input
          color="primary"
          type="text"
          label={
            <OptionalLabel optionalText={optionalText}>
              {t('customer.lastName')}
            </OptionalLabel>
          }
          placeholder={t('customer.lastName')}
          labelClassName="text-sm font-medium text-gray-900"
          {...register('last_name')}
          error={errors?.last_name?.message}
        />
      </div>

      {/* Contact Info */}
      <div className="grid grid-cols-2 gap-4">
        <Input
          color="primary"
          type="email"
          label={
            <OptionalLabel optionalText={optionalText}>
              {t('customer.email')}
            </OptionalLabel>
          }
          placeholder="email@example.com"
          labelClassName="text-sm font-medium text-gray-900"
          {...register('email')}
          error={errors?.email?.message}
        />
        <Input
          color="primary"
          type="tel"
          label={
            <OptionalLabel optionalText={optionalText}>
              {t('customer.phone')}
            </OptionalLabel>
          }
          placeholder="+49 123 456789"
          labelClassName="text-sm font-medium text-gray-900"
          {...register('phone')}
          error={errors?.phone?.message}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          color="primary"
          type="tel"
          label={
            <OptionalLabel optionalText={optionalText}>
              {t('customer.mobile')}
            </OptionalLabel>
          }
          placeholder="+49 170 1234567"
          labelClassName="text-sm font-medium text-gray-900"
          {...register('mobile')}
          error={errors?.mobile?.message}
        />
        <Input
          color="primary"
          type="url"
          label={
            <OptionalLabel optionalText={optionalText}>
              {t('customer.website')}
            </OptionalLabel>
          }
          placeholder="https://example.com"
          labelClassName="text-sm font-medium text-gray-900"
          {...register('website')}
          error={errors?.website?.message}
        />
      </div>

      {/* Tax ID (especially for companies) */}
      {customerType === 'COMPANY' && (
        <Input
          color="primary"
          type="text"
          label={
            <OptionalLabel optionalText={optionalText}>
              {t('customer.taxId')}
            </OptionalLabel>
          }
          placeholder="DE123456789"
          labelClassName="text-sm font-medium text-gray-900"
          {...register('tax_id')}
          error={errors?.tax_id?.message}
        />
      )}
    </div>
  );
}
