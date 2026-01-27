'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { useTranslations, useLocale } from 'next-intl';
import { Input } from '@/components/ui/input';
import cn from '@/utils/class-names';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import { PhoneNumber } from '@/components/ui/phone-input';
import { DatePicker } from '@/components/ui/datepicker';
import type { FullInstructorSchemaType } from '../types';
import { registerLocale } from 'react-datepicker';
import { de, enUS } from 'date-fns/locale';
import { CountryInfo } from '@/utils/api/types';
import { salutationOption } from '../../create-edit/components/form-select-data';

registerLocale('de', de);
registerLocale('en', enUS);

const AutoComplete = dynamic(() => import('@/components/ui/autocomplete'), {
  ssr: false,
  loading: () => <SelectLoader />,
});

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

interface StepPersonalProps {
  className?: string;
  countries?: CountryInfo[];
}

export default function StepPersonal({
  className,
  countries = [],
}: StepPersonalProps) {
  const t = useTranslations('common.instructorRegistration.steps.personal');
  const locale = useLocale();

  const {
    register,
    control,
    trigger,
    formState: { errors },
  } = useFormContext<FullInstructorSchemaType>();

  const countriesOptions = countries.length
    ? countries
        .map((country) => ({
          value:
            locale === 'de'
              ? country.translations?.deu?.common || country.name?.common
              : country.name?.common,
          name:
            locale === 'de'
              ? country.translations?.deu?.common || country.name?.common
              : country.name?.common,
          flag: country.flags?.png,
        }))
        .filter((item) => item.name)
        .sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''))
    : [];

  return (
    <div className={cn('space-y-6', className)}>
      {/* Section Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">{t('title')}</h3>
        <p className="mt-1 text-sm text-gray-500">{t('description')}</p>
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Salutation */}
        <Controller
          name="personal.salutation"
          control={control}
          render={({ field: { onChange, value } }) => (
            <SelectDropdown
              returnType="string"
              name="salutation"
              options={salutationOption}
              value={value}
              onChange={onChange}
              label={`${t('fields.salutation')} *`}
              selectedKeys={value ? [value] : []}
              errorMessage={errors?.personal?.salutation?.message}
            />
          )}
        />

        {/* Birthday */}
        <Controller
          name="personal.birthday"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => (
            <DatePicker
              locale={locale}
              selected={value}
              inputProps={{ label: `${t('fields.birthday')} *` }}
              placeholderText={t('fields.birthdayPlaceholder')}
              dateFormat="dd.MM.yyyy"
              onChange={onChange}
              onBlur={onBlur}
              showYearDropdown
              scrollableYearDropdown
              showMonthDropdown
              scrollableMonthYearDropdown
              yearDropdownItemNumber={40}
              error={errors?.personal?.birthday?.message}
              maxDate={
                new Date(new Date().setFullYear(new Date().getFullYear() - 18))
              }
            />
          )}
        />

        {/* First Name */}
        <Input
          color="primary"
          label={`${t('fields.firstName')} *`}
          placeholder={t('fields.firstNamePlaceholder')}
          {...register('personal.first_name')}
          error={errors?.personal?.first_name?.message}
          autoComplete="off"
        />

        {/* Last Name */}
        <Input
          color="primary"
          autoComplete="off"
          label={`${t('fields.lastName')} *`}
          placeholder={t('fields.lastNamePlaceholder')}
          {...register('personal.last_name')}
          error={errors?.personal?.last_name?.message}
        />

        {/* Middle Name */}
        <Input
          color="primary"
          autoComplete="off"
          label={t('fields.middleName')}
          placeholder={t('fields.middleNamePlaceholder')}
          {...register('personal.middle_name')}
          error={errors?.personal?.middle_name?.message}
          className="col-span-full"
        />

        {/* Email */}
        <Input
          color="primary"
          autoComplete="off"
          label={`${t('fields.email')} *`}
          placeholder={t('fields.emailPlaceholder')}
          {...register('personal.email')}
          error={errors?.personal?.email?.message}
          onBlur={() => trigger('personal.email', { shouldFocus: true })}
        />

        {/* Phone */}
        <Controller
          name="personal.telephone"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => (
            <PhoneNumber
              color="primary"
              label={`${t('fields.telephone')} *`}
              country="de"
              onBlur={onBlur}
              value={value}
              onChange={onChange}
              error={errors?.personal?.telephone?.message}
            />
          )}
        />

        {/* Address */}
        <Input
          color="primary"
          autoComplete="off"
          label={`${t('fields.address')} *`}
          placeholder={t('fields.addressPlaceholder')}
          {...register('personal.address')}
          error={errors?.personal?.address?.message}
          className="col-span-full"
        />

        {/* Postcode */}
        <Input
          color="primary"
          autoComplete="off"
          label={`${t('fields.postcode')} *`}
          placeholder={t('fields.postcodePlaceholder')}
          {...register('personal.postcode')}
          type="number"
          onBlur={() => trigger('personal.postcode', { shouldFocus: true })}
          error={errors?.personal?.postcode?.message}
        />

        {/* City */}
        <Input
          color="primary"
          autoComplete="off"
          label={`${t('fields.city')} *`}
          placeholder={t('fields.cityPlaceholder')}
          {...register('personal.city')}
          error={errors?.personal?.city?.message}
        />

        {/* Country */}
        <Controller
          name="personal.country"
          control={control}
          render={({ field: { onChange, value } }) => (
            <AutoComplete
              color="primary"
              name="country"
              options={countriesOptions}
              value={value}
              onInputChange={onChange}
              label={`${t('fields.country')} *`}
              defaultInputValue={value}
              errorMessage={errors?.personal?.country?.message}
              returnType="string"
            />
          )}
        />
      </div>
    </div>
  );
}
