'use client';

import React from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import SelectLoader from '@/components/loader/select-loader';
import dynamic from 'next/dynamic';
import { useCommonTranslation } from '@/hooks/use-translation';
import type { addBenefactorInput } from '@/utils/validators/kostentraeger-schema';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

interface StepGeneralProps {
  branchOptions: { name: string; value: string }[];
  paymentOptions: { name: string; value: string }[];
}

export default function StepGeneral({
  branchOptions,
  paymentOptions,
}: StepGeneralProps) {
  const { t } = useCommonTranslation();
  const {
    register,
    control,
    trigger,
    formState: { errors },
  } = useFormContext<addBenefactorInput>();

  return (
    <div className="grid flex-1 grid-cols-1 gap-x-4 gap-y-6 text-gray-700 md:grid-cols-2">
      <Controller
        control={control}
        name="branch_ids"
        render={({ field: { onChange, value } }) => (
          <SelectDropdown
            returnType="array"
            selectionMode="multiple"
            withCheckBox
            withChips
            name="branch_ids"
            label={t('forms.labels.branch')}
            placeholder={t('forms.placeholders.selectBranch')}
            options={branchOptions}
            selectedKeys={value}
            value={value}
            onChange={onChange}
            errorMessage={errors?.branch_ids?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="payment_method_ids"
        render={({ field: { onChange, value } }) => (
          <SelectDropdown
            returnType="array"
            selectionMode="multiple"
            withCheckBox
            withChips
            name="payment_method_ids"
            label={t('forms.labels.paymentMethod')}
            placeholder={t('forms.placeholders.selectPaymentMethod')}
            options={paymentOptions}
            selectedKeys={value}
            value={value}
            onChange={onChange}
            errorMessage={errors?.payment_method_ids?.message}
          />
        )}
      />

      <Input
        maxLength={50}
        autoComplete="off"
        type="text"
        label={t('forms.labels.fullName')}
        labelClassName="text-sm font-medium"
        className="col-span-full"
        placeholder={t('forms.placeholders.enterFullName')}
        {...register('name')}
        error={errors?.name?.message}
        onBlur={() => trigger('name')}
        color="primary"
      />

      <Input
        maxLength={50}
        autoComplete="off"
        label={t('forms.labels.email')}
        placeholder={t('forms.placeholders.enterEmail')}
        {...register('email')}
        onBlur={() => trigger('email')}
        error={errors.email?.message as string}
        className="col-span-full"
        color="primary"
      />

      <Controller
        control={control}
        name="info"
        render={({ field: { onChange, value } }) => (
          <Textarea
            name="info"
            value={value ?? ''}
            onChange={onChange}
            label={t('forms.labels.info')}
            onBlur={() => trigger('info')}
            placeholder={t('forms.placeholders.enterAdditionalInfo')}
            className="col-span-full [&>.ql-container_.ql-editor]:min-h-[100px]"
            labelClassName="font-medium text-gray-700 mb-1.5"
            error={errors?.info?.message as string}
            color="primary"
          />
        )}
      />
    </div>
  );
}
