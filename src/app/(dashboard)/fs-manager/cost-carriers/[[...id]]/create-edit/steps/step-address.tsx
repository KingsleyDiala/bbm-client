'use client';

import React from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { PhoneNumber } from '@/components/ui/phone-input';
import { useCommonTranslation } from '@/hooks/use-translation';
import type { addBenefactorInput } from '@/utils/validators/kostentraeger-schema';

export default function StepAddress() {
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
        name="telephone"
        control={control}
        render={({ field: { value, onChange } }) => (
          <PhoneNumber
            color="primary"
            label={t('forms.labels.phone')}
            country="de"
            value={value}
            onChange={onChange}
            error={errors?.telephone?.message as string | undefined}
            onBlur={() => trigger('telephone')}
          />
        )}
      />

      <Controller
        name="telephone_office"
        control={control}
        render={({ field: { value, onChange } }) => (
          <PhoneNumber
            color="primary"
            label={t('forms.labels.telephoneOffice')}
            country="de"
            value={value}
            onChange={onChange}
            onBlur={() => trigger('telephone_office')}
            error={errors?.telephone_office?.message as string | undefined}
          />
        )}
      />

      <Input
        maxLength={80}
        autoComplete="off"
        label={t('forms.labels.address')}
        placeholder={t('forms.placeholders.searchAddress')}
        {...register('address')}
        onBlur={() => trigger('address')}
        error={errors.address?.message as string}
        color="primary"
      />

      <Input
        maxLength={80}
        autoComplete="off"
        label={t('forms.labels.additionalAddress')}
        placeholder={t('forms.placeholders.enterAdditionalAddress')}
        {...register('additional_address')}
        onBlur={() => trigger('additional_address')}
        error={errors.additional_address?.message as string}
        color="primary"
      />

      <Input
        label={t('forms.labels.postalCode')}
        placeholder={t('forms.placeholders.enterPostalCode')}
        {...register('postcode')}
        maxLength={5}
        onBlur={() => trigger('postcode')}
        type="number"
        error={errors.postcode?.message as string}
        color="primary"
      />

      <Input
        maxLength={30}
        autoComplete="off"
        label={t('forms.labels.city')}
        placeholder={t('forms.placeholders.enterCity')}
        {...register('city')}
        onBlur={() => trigger('city')}
        error={errors.city?.message as string}
        color="primary"
      />
    </div>
  );
}
