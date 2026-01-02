'use client';

import { Controller, useFormContext } from 'react-hook-form';
import cn from '@/utils/class-names';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import { DatePicker } from '@/components/ui/datepicker';
import { Password } from 'rizzui';
import type { FullUserSchemaType } from '../types';
import { registerLocale } from 'react-datepicker';
import de from 'date-fns/locale/de';
import { UserStatus } from '@/data/api/helper/user';

registerLocale('de', de);

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

interface StepAccessProps {
  className?: string;
  isEditMode?: boolean;
}

export default function StepAccess({
  className,
  isEditMode = false,
}: StepAccessProps) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<FullUserSchemaType>();

  const statusOptions = Object.values(UserStatus).map((x) => ({
    name: x,
    value: x,
    key: x,
    label: x,
  }));

  return (
    <div className={cn('space-y-6', className)}>
      {/* Section Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          Zugang & Sicherheit
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Konfigurieren Sie die Zugriffsrechte und das Passwort
        </p>
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Roles */}
        <Controller
          name="access.roles"
          control={control}
          render={({ field: { name, onChange, value, onBlur } }) => (
            <SelectDropdown
              options={[]}
              value={value}
              onBlur={onBlur}
              onChange={onChange}
              name={name}
              label="Rolle *"
              className="col-span-full"
              errorMessage={errors?.access?.roles?.message}
            />
          )}
        />

        {/* Status */}
        <Controller
          name="access.status"
          control={control}
          render={({ field: { name, onChange, value, onBlur } }) => (
            <SelectDropdown
              options={statusOptions}
              value={value}
              onBlur={onBlur}
              onChange={onChange}
              name={name}
              label="Status *"
              returnType="string"
              errorMessage={errors?.access?.status?.message}
            />
          )}
        />

        {/* Active Since */}
        <Controller
          name="access.active_since"
          control={control}
          render={({ field: { onBlur, onChange, value } }) => (
            <div className="w-full">
              <DatePicker
                locale={'de'}
                selected={value}
                placeholderText="Datum auswählen"
                dateFormat="dd.MM.yyyy"
                onChange={onChange}
                label="Aktiv ab *"
                onBlur={onBlur}
                showYearDropdown
                className="w-full"
                scrollableYearDropdown
                showMonthDropdown
                scrollableMonthYearDropdown
                yearDropdownItemNumber={40}
                error={errors?.access?.active_since?.message}
              />
            </div>
          )}
        />

        {/* Temporary Password */}
        <Password
          autoComplete="off"
          {...register('access.temporary_password')}
          label={isEditMode ? 'Neues Passwort (optional)' : 'Passwort *'}
          autoSave="off"
          autoCorrect="off"
          helperText="Achtung: dieses Passwort ist vorübergehend und muss bei der ersten Anmeldung geändert werden."
          className="col-span-full"
          placeholder="Ein Passwort für den Benutzer eingeben"
          error={errors?.access?.temporary_password?.message}
        />
      </div>
    </div>
  );
}
