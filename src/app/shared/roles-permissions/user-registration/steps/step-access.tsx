'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { useTranslations, useLocale } from 'next-intl';
import cn from '@/utils/class-names';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import { DatePicker } from '@/components/ui/datepicker';
import { Password } from 'rizzui';
import type { FullUserSchemaType } from '../types';
import { registerLocale } from 'react-datepicker';
import de from 'date-fns/locale/de';
import enUS from 'date-fns/locale/en-US';
import { UserStatus } from '@/data/api/helper/user';
import type { TRole } from '@/data/api/helper/roles';

// Register both locales for date picker
registerLocale('de', de);
registerLocale('en', enUS);

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

interface RoleOption {
  value: string;
  name: string;
  [key: string]: unknown;
}

interface StepAccessProps {
  className?: string;
  isEditMode?: boolean;
  roles?: TRole[];
}

export default function StepAccess({
  className,
  isEditMode = false,
  roles = [],
}: StepAccessProps) {
  const t = useTranslations('roles.userRegistration');
  const tRoles = useTranslations('roles');
  const locale = useLocale();
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<FullUserSchemaType>();

  // Transform status to localized options
  const statusOptions = Object.values(UserStatus).map((x) => ({
    name: tRoles.has(`statusNames.${x}`) ? tRoles(`statusNames.${x}`) : x,
    value: x,
    key: x,
    label: tRoles.has(`statusNames.${x}`) ? tRoles(`statusNames.${x}`) : x,
  }));

  // Transform roles to localized select options
  const roleOptions: RoleOption[] = roles.map((role) => ({
    value: role.id,
    name: tRoles.has(`roleNames.${role.name}`)
      ? tRoles(`roleNames.${role.name}`)
      : role.name,
  }));

  return (
    <div className={cn('space-y-6', className)}>
      {/* Section Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          {t('access.title')}
        </h3>
        <p className="mt-1 text-sm text-gray-500">{t('access.description')}</p>
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Roles */}
        <Controller
          name="access.roles"
          control={control}
          render={({ field: { name, onChange, value, onBlur } }) => (
            <SelectDropdown
              options={roleOptions}
              value={value}
              onBlur={onBlur}
              onChange={onChange}
              name={name}
              label={t('access.role')}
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
              label={t('access.status')}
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
                locale={locale}
                selected={value}
                placeholderText={t('common.selectDate')}
                dateFormat="dd.MM.yyyy"
                onChange={onChange}
                label={t('access.activeSince')}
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
          color="primary"
          autoComplete="off"
          {...register('access.temporary_password')}
          label={isEditMode ? t('access.newPassword') : t('access.password')}
          autoSave="off"
          autoCorrect="off"
          helperText={t('access.passwordHelperText')}
          className="col-span-full"
          placeholder={t('access.passwordPlaceholder')}
          error={errors?.access?.temporary_password?.message}
        />
      </div>
    </div>
  );
}
