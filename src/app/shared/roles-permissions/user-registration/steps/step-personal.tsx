'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import cn from '@/utils/class-names';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import { DatePicker } from '@/components/ui/datepicker';
import type { FullUserSchemaType } from '../types';
import { registerLocale } from 'react-datepicker';
import de from 'date-fns/locale/de';
import { salutationOption } from '@/app/(dashboard)/fs-manager/fahrlehrer/create-edit/components/form-select-data';

registerLocale('de', de);

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

interface StepPersonalProps {
  className?: string;
}

export default function StepPersonal({ className }: StepPersonalProps) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<FullUserSchemaType>();

  return (
    <div className={cn('space-y-6', className)}>
      {/* Section Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          Persönliche Informationen
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Geben Sie die persönlichen Daten des Benutzers ein
        </p>
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Salutation */}
        <Controller
          name="personal.salutation"
          control={control}
          render={({ field: { name, onChange, value, onBlur } }) => (
            <SelectDropdown
              options={salutationOption}
              value={value}
              onBlur={onBlur}
              onChange={onChange}
              name={name}
              label="Anrede *"
              returnType="string"
              className="col-span-full"
              errorMessage={errors?.personal?.salutation?.message}
            />
          )}
        />

        {/* First Name */}
        <Input
          label="Vorname *"
          placeholder="Vornamen eingeben"
          {...register('personal.first_name')}
          error={errors?.personal?.first_name?.message}
        />

        {/* Middle Name */}
        <Input
          label="Mittlerer Name (optional)"
          placeholder="Mittlerer Name eingeben"
          {...register('personal.middle_name')}
          error={errors?.personal?.middle_name?.message}
        />

        {/* Last Name */}
        <Input
          label="Nachname *"
          className="col-span-full"
          placeholder="Nachname eingeben"
          {...register('personal.last_name')}
          error={errors?.personal?.last_name?.message}
        />

        {/* Birthday */}
        <Controller
          name="personal.birthday"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => (
            <div className="col-span-full">
              <DatePicker
                locale={'de'}
                selected={value}
                placeholderText="Datum auswählen"
                dateFormat="dd.MM.yyyy"
                label="Geburtsdatum *"
                onChange={onChange}
                onBlur={onBlur}
                showYearDropdown
                scrollableYearDropdown
                showMonthDropdown
                scrollableMonthYearDropdown
                yearDropdownItemNumber={40}
                maxDate={
                  new Date(
                    new Date().setFullYear(new Date().getFullYear() - 10)
                  )
                }
                error={errors?.personal?.birthday?.message}
              />
            </div>
          )}
        />
      </div>
    </div>
  );
}
