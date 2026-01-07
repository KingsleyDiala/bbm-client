'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import { NumberInput } from 'rizzui';
import cn from '@/utils/class-names';
import { AddressAutofill } from '@mapbox/search-js-react';
import type { FullUserSchemaType } from '../types';
import { AddressData } from '@/utils/api/types';

const accessToken = process.env.NEXT_PUBLIC_MAP_BOX_ACCESS_TOKEN as string;

interface StepContactProps {
  className?: string;
}

export default function StepContact({ className }: StepContactProps) {
  const t = useTranslations('roles.userRegistration');
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = useFormContext<FullUserSchemaType>();

  return (
    <div className={cn('space-y-6', className)}>
      {/* Section Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          {t('contact.title')}
        </h3>
        <p className="mt-1 text-sm text-gray-500">{t('contact.description')}</p>
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Email */}
        <Input
          color="primary"
          label={t('contact.email')}
          autoComplete="off"
          autoSave="off"
          placeholder={t('contact.emailPlaceholder')}
          className="col-span-full"
          {...register('contact.email')}
          error={errors?.contact?.email?.message}
        />

        {/* Phone */}
        <Controller
          control={control}
          name="contact.phone"
          render={({ field: { onChange, value, onBlur } }) => (
            <NumberInput
              color="primary"
              autoComplete="off"
              autoSave="off"
              onChange={onChange}
              className="col-span-full"
              onBlur={onBlur}
              value={value}
              formatType="pattern"
              format="+49 (####) ########"
              allowEmptyFormatting
              mask="_"
              customInput={Input as React.ComponentType<unknown>}
              {...{ label: t('contact.phone') }}
            />
          )}
        />

        {/* Address with Autofill */}
        {/* @ts-ignore */}
        <AddressAutofill
          options={{
            language: 'de',
            country: 'DE',
          }}
          onRetrieve={(d) => {
            const selectedStreet = d.features[0].properties as AddressData;
            setValue('contact.postcode', selectedStreet.postcode, {
              shouldDirty: true,
            });
            setValue('contact.city', selectedStreet.place, {
              shouldDirty: true,
            });
            setValue('contact.country', selectedStreet.country, {
              shouldDirty: true,
            });
          }}
          accessToken={accessToken}
        >
          <Input
            color="primary"
            autoComplete="street-address"
            placeholder={t('contact.addressPlaceholder')}
            label={t('contact.address')}
            {...register('contact.address')}
            error={errors?.contact?.address?.message}
          />
        </AddressAutofill>

        {/* Postcode */}
        <Input
          color="primary"
          type="text"
          autoComplete="off"
          autoSave="off"
          placeholder={t('contact.postcodePlaceholder')}
          label={t('contact.postcode')}
          {...register('contact.postcode')}
          error={errors?.contact?.postcode?.message}
        />

        {/* City */}
        <Input
          color="primary"
          type="text"
          autoComplete="off"
          autoSave="off"
          placeholder={t('contact.cityPlaceholder')}
          label={t('contact.city')}
          {...register('contact.city')}
          error={errors?.contact?.city?.message}
        />

        {/* Country */}
        <Input
          color="primary"
          type="text"
          autoComplete="off"
          autoSave="off"
          label={t('contact.country')}
          placeholder={t('contact.countryPlaceholder')}
          {...register('contact.country')}
          error={errors?.contact?.country?.message}
        />
      </div>
    </div>
  );
}
