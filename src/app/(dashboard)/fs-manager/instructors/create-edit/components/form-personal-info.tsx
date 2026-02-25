'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import FormGroup from '@/app/shared/form-group';
import cn from '@/utils/class-names';
import { DatePicker } from '@/components/ui/datepicker';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import { PhoneNumber } from '@/components/ui/phone-input';
import { CountryInfo } from '@/utils/api/types';
import { TBranch } from '@/data/api/helper/fahrschule/branch';
import { salutationOption } from './form-select-data';
import { registerLocale } from 'react-datepicker';
import { de, enUS } from 'date-fns/locale';
import { useCommonTranslation } from '@/hooks/use-translation';
import AddressAutofillInput from '@/components/form/address-autofill-input';
import React, { useEffect, useMemo, useState } from 'react';

registerLocale('de', de);
registerLocale('en', enUS);

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

const MultiSelect = dynamic(
  () => import('@/components/ui/multi-select'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

export default function PersonalInfoSection({
  className,
  countries = [],
  branches = [],
}: {
  className?: string;
  countries?: CountryInfo[];
  branches?: TBranch[];
}) {
  const { t } = useCommonTranslation();
  const [selectedAddress, setSelectedAddress] = useState<{
    address_line1?: string;
    postcode?: string;
    place?: string;
    country?: string;
  } | null>(null);

  const {
    register,
    control,
    trigger,
    setValue,
    formState: { errors },
  } = useFormContext();

  // Auto-fill address fields when address is selected from autocomplete
  useEffect(() => {
    if (selectedAddress) {
      if (selectedAddress.postcode) {
        setValue('postcode', selectedAddress.postcode);
      }
      if (selectedAddress.place) {
        setValue('city', selectedAddress.place);
      }
      if (selectedAddress.country) {
        setValue('country', selectedAddress.country);
      }
    }
  }, [selectedAddress, setValue]);

  const branchOptions = useMemo(
    () =>
      branches
        .filter((b) => b.is_active)
        .map((branch) => ({
          value: branch.id,
          name: branch.name,
        })),
    [branches]
  );

  const countriesOptions = React.useMemo(() => {
    if (!countries.length) return [];
    const options = countries
      .map((country) => ({
        value: country.translations?.deu?.common || country.name?.common,
        name: country.translations?.deu?.common || country.name?.common,
        description: country.translations?.deu?.official || country.name?.official,
        avatar: country.flags?.png,
      }))
      .filter((item) => item.name)
      .sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''));
    return options;
  }, [countries]);

  return (
    <FormGroup
      title={t('forms.sections.personalInfo')}
      description="Füg hier die erforderlichen persönlichen Informationen die sich auf den Fahrlehrer bezieht hinzu"
      className={cn(className)}
    >
      <Controller
        name="salutation"
        control={control}
        render={({ field: { onChange, value } }) => (
          <SelectDropdown
            returnType="string"
            name="salutation"
            options={salutationOption}
            value={value}
            onChange={onChange}
            label={t('forms.labels.salutation')}
            selectedKeys={[value]}
            errorMessage={errors?.salutation?.message as string}
            className="col-span-[1/2]"
          />
        )}
      />

      <Input
        label={t('forms.labels.firstName')}
        placeholder={t('forms.placeholders.enterFirstName')}
        {...register('first_name')}
        error={errors.first_name?.message as string}
        autoFocus
        autoComplete="none"
      />

      <Input
        autoComplete="none"
        label={t('forms.labels.lastName')}
        placeholder={t('forms.placeholders.enterLastName')}
        {...register('last_name')}
        error={errors.last_name?.message as string}
      />

      <Input
        autoComplete="none"
        label={t('forms.labels.middleName')}
        placeholder={t('forms.placeholders.enterMiddleName')}
        {...register('middle_name')}
        error={errors.middle_name?.message as string}
        className="col-span-[1/2]"
      />

      <Input
        autoComplete="none"
        label={t('forms.labels.email')}
        placeholder={t('forms.placeholders.enterEmail')}
        {...register('email')}
        error={errors.email?.message as string}
        onBlur={() => trigger('email', { shouldFocus: true })}
      />

      <Controller
        name="telephone"
        control={control}
        render={({ field: { value, onChange, onBlur } }) => (
          <PhoneNumber
            label={t('forms.labels.phone')}
            country="de"
            onBlur={onBlur}
            value={value}
            onChange={onChange}
            // @ts-ignore
            error={errors?.telephone?.message as string}
          />
        )}
      />

      {/* Address with Mapbox Autofill */}
      <div className="col-span-full">
        <AddressAutofillInput
          label={t('forms.labels.address')}
          placeholder={t('forms.placeholders.searchAddress')}
          error={errors.address?.message as string}
          onAddressRetrieved={setSelectedAddress}
          inputProps={register('address')}
        />
      </div>

      <Input
        label={t('forms.labels.postalCode')}
        placeholder={t('forms.placeholders.enterPostalCode')}
        {...register('postcode')}
        error={errors.postcode?.message as string}
        autoComplete="postal-code"
      />

      <Input
        label={t('forms.labels.city')}
        placeholder={t('forms.placeholders.enterCity')}
        {...register('city')}
        error={errors.city?.message as string}
        autoComplete="address-level2"
      />

      <Controller
        name="country"
        control={control}
        render={({ field: { onChange, value } }) => (
          <MultiSelect
            searchable
            options={countriesOptions}
            value={value ? [value] : []}
            onChange={(vals) => onChange((vals[0] as string) || '')}
            label={t('forms.labels.country')}
            error={errors?.country?.message as string}
            disablePortal
          />
        )}
      />

      <Controller
        name="birthday"
        control={control}
        render={({ field: { value, onChange, onBlur } }) => {
          return (
            <DatePicker
              locale={'de'}
              selected={value}
              inputProps={{ label: t('forms.labels.birthDate') }}
              placeholderText={t('forms.placeholders.selectDate')}
              dateFormat="dd.MM.yyyy"
              onChange={onChange}
              onBlur={onBlur}
              showYearDropdown
              scrollableYearDropdown
              showMonthDropdown
              scrollableMonthYearDropdown
              yearDropdownItemNumber={40}
              error={errors.birthday?.message as string}
              maxDate={
                new Date(new Date().setFullYear(new Date().getFullYear() - 18))
              }
            />
          );
        }}
      />

      <Controller
        name="branch_id"
        control={control}
        render={({ field: { onChange, value } }) => (
          <SelectDropdown
            returnType="string"
            name="branch_id"
            options={branchOptions}
            value={value || ''}
            onChange={onChange}
            label={t('forms.labels.branch')}
            selectedKeys={value ? [value] : []}
          />
        )}
      />
    </FormGroup>
  );
}
