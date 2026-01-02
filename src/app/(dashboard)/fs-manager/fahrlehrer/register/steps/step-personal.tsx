'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import cn from '@/utils/class-names';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import { PhoneNumber } from '@/components/ui/phone-input';
import { DatePicker } from '@/components/ui/datepicker';
import type { FullInstructorSchemaType } from '../types';
import { registerLocale } from 'react-datepicker';
import de from 'date-fns/locale/de';
import en from 'date-fns/locale/en-US';
import { CountryInfo } from '@/utils/api/types';
import { salutationOption } from '../../create-edit/components/form-select-data';

registerLocale('de', de);
registerLocale('en', en);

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
  const {
    register,
    control,
    trigger,
    formState: { errors },
  } = useFormContext<FullInstructorSchemaType>();

  const countriesOptions = countries.length
    ? countries
        .map((country) => ({
          value: country.translations?.deu?.common || country.name?.common,
          name: country.translations?.deu?.common || country.name?.common,
          flag: country.flags?.png,
        }))
        .sort((a, b) => a.name.localeCompare(b.name))
    : [];

  return (
    <div className={cn('space-y-6', className)}>
      {/* Section Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          Persönliche Informationen
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Geben Sie die persönlichen Daten des Fahrlehrers ein
        </p>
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
              label="Anrede *"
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
              locale={'de'}
              selected={value}
              inputProps={{ label: 'Geburtsdatum *' }}
              placeholderText="Datum auswählen"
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
          label="Vorname *"
          placeholder="Vornamen eingeben"
          {...register('personal.first_name')}
          error={errors?.personal?.first_name?.message}
          autoComplete="off"
        />

        {/* Last Name */}
        <Input
          autoComplete="off"
          label="Nachname *"
          placeholder="Nachnamen eingeben"
          {...register('personal.last_name')}
          error={errors?.personal?.last_name?.message}
        />

        {/* Middle Name */}
        <Input
          autoComplete="off"
          label="Mittlerer Name (optional)"
          placeholder="Mittleren Namen eingeben"
          {...register('personal.middle_name')}
          error={errors?.personal?.middle_name?.message}
          className="col-span-full"
        />

        {/* Email */}
        <Input
          autoComplete="off"
          label="E-Mail *"
          placeholder="E-Mail-Adresse eingeben"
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
              label="Telefon *"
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
          autoComplete="off"
          label="Adresse *"
          placeholder="Adresse eingeben"
          {...register('personal.address')}
          error={errors?.personal?.address?.message}
          className="col-span-full"
        />

        {/* Postcode */}
        <Input
          autoComplete="off"
          label="Postleitzahl *"
          placeholder="PLZ eingeben"
          {...register('personal.postcode')}
          type="number"
          onBlur={() => trigger('personal.postcode', { shouldFocus: true })}
          error={errors?.personal?.postcode?.message}
        />

        {/* City */}
        <Input
          autoComplete="off"
          label="Stadt *"
          placeholder="Stadt eingeben"
          {...register('personal.city')}
          error={errors?.personal?.city?.message}
        />

        {/* Country */}
        <Controller
          name="personal.country"
          control={control}
          render={({ field: { onChange, value } }) => (
            <AutoComplete
              name="country"
              options={countriesOptions}
              value={value}
              onInputChange={onChange}
              label="Land *"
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
