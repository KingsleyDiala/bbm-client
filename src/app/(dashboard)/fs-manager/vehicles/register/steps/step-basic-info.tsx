'use client';

import { useState, useEffect } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import cn from '@/utils/class-names';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import type { FullVehicleSchemaType, VehicleFormUtils } from '../types';
import MultiSelect from '@/components/ui/multi-select';
import { useDebounce } from '@/hooks/use-debounce';
import { useCommonTranslation } from '@/hooks/use-translation';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

interface StepBasicInfoProps {
  className?: string;
  utils: VehicleFormUtils;
  isEditMode?: boolean;
  excludeVehicleId?: string;
}

export default function StepBasicInfo({
  className,
  utils,
  isEditMode = false,
  excludeVehicleId,
}: StepBasicInfoProps) {
  const { t } = useCommonTranslation();
  const {
    register,
    control,
    trigger,
    watch,
    formState: { errors },
  } = useFormContext<FullVehicleSchemaType>();

  // Debounced license plate duplicate check
  const licensePlateValue = watch('basicInfo.license_plate');
  const debouncedPlate = useDebounce(licensePlateValue, 500);
  const [plateError, setPlateError] = useState('');
  const [isCheckingPlate, setIsCheckingPlate] = useState(false);

  useEffect(() => {
    if (!debouncedPlate || debouncedPlate.length < 2) {
      setPlateError('');
      setIsCheckingPlate(false);
      return;
    }

    let cancelled = false;
    setIsCheckingPlate(true);

    vehicleApi
      .checkLicensePlate(debouncedPlate, excludeVehicleId)
      .then((res) => {
        if (!cancelled) {
          setPlateError(
            res.data?.exists
              ? t('vehicleValidation.licensePlateInUse')
              : ''
          );
        }
      })
      .catch(() => {
        if (!cancelled) setPlateError('');
      })
      .finally(() => {
        if (!cancelled) setIsCheckingPlate(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedPlate, excludeVehicleId, t]);

  const opt = t('vehicleForm.optional');
  const req = t('vehicleForm.required');

  // Vehicle type options
  const vehicleTypeKeys = [
    'sedan', 'suv', 'coupe', 'convertible', 'hatchback',
    'wagon', 'van', 'truck', 'motorcycle',
  ] as const;

  const vehicleTypeOptions = vehicleTypeKeys.map((key) => ({
    name: t(`vehicleForm.vehicleTypes.${key}`),
    value: key,
  }));

  // Year options
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 1899 + 2 }, (_, i) =>
    (currentYear + 2 - i).toString()
  );

  return (
    <div className={cn('flex flex-1 flex-col space-y-6', className)}>
      {/* Section Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          {t('vehicleForm.sections.basicInfo')}
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          {t('vehicleForm.sections.basicInfoDesc')}
        </p>
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Vehicle Name - Required */}
        <Controller
          control={control}
          name="basicInfo.name"
          render={({ field: { onChange, value } }) => (
            <Input
              maxLength={100}
              autoComplete="off"
              type="text"
              color="primary"
              label={`${t('vehicleForm.labels.vehicleName')} ${req}`}
              placeholder={t('vehicleForm.placeholders.vehicleName')}
              className="col-span-full"
              onChange={onChange}
              value={value}
              onBlur={() => trigger('basicInfo.name')}
              error={errors?.basicInfo?.name?.message}
            />
          )}
        />

        {/* License Plate - Required */}
        <Input
          maxLength={20}
          autoComplete="off"
          color="primary"
          type="text"
          label={`${t('vehicleForm.labels.licensePlate')} ${req}`}
          placeholder={t('vehicleForm.placeholders.licensePlate')}
          className="col-span-full"
          {...register('basicInfo.license_plate')}
          onBlur={() => trigger('basicInfo.license_plate')}
          error={
            errors?.basicInfo?.license_plate?.message ||
            plateError ||
            (isCheckingPlate
              ? t('vehicleValidation.checkingLicensePlate')
              : undefined)
          }
        />

        {/* Brand - Optional */}
        <Controller
          control={control}
          name="basicInfo.brand"
          render={({ field: { onChange, value, onBlur } }) => (
            <MultiSelect
              onBlur={onBlur}
              label={`${t('vehicleForm.labels.brand')} ${opt}`}
              placeholder={t('vehicleForm.placeholders.brand')}
              options={utils.brandOptions.map((opt) => ({
                name: opt.name,
                label: opt.name,
                value: opt.value,
              }))}
              value={value ? [value] : []}
              onChange={(selected) => onChange(selected[0] || '')}
              error={errors?.basicInfo?.brand?.message}
              searchable
              clearable
            />
          )}
        />

        {/* Model - Optional */}
        <Input
          maxLength={50}
          autoComplete="off"
          type="text"
          label={`${t('vehicleForm.labels.model')} ${opt}`}
          placeholder={t('vehicleForm.placeholders.model')}
          color="primary"
          {...register('basicInfo.model')}
          onBlur={() => trigger('basicInfo.model')}
          error={errors?.basicInfo?.model?.message}
        />

        {/* Vehicle Type - Optional */}
        <Controller
          control={control}
          name="basicInfo.vehicle_type"
          render={({ field: { onChange, value } }) => (
            <SelectDropdown
              returnType="string"
              name="vehicle_type"
              label={`${t('vehicleForm.labels.vehicleType')} ${opt}`}
              options={vehicleTypeOptions}
              selectedKeys={value ? [value] : []}
              value={value}
              onChange={onChange}
              errorMessage={errors?.basicInfo?.vehicle_type?.message}
            />
          )}
        />

        {/* Year - Optional */}
        <Controller
          name="basicInfo.year"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => (
            <MultiSelect
              onBlur={onBlur}
              label={`${t('vehicleForm.labels.year')} ${opt}`}
              placeholder={t('vehicleForm.placeholders.year')}
              options={years.map((year) => ({
                name: year,
                label: year,
                value: year,
              }))}
              value={value ? [value] : []}
              onChange={(selected) => onChange(selected[0] || '')}
              error={errors?.basicInfo?.year?.message}
              searchable
              clearable
            />
          )}
        />

        {/* Color - Optional */}
        <Controller
          name="basicInfo.color"
          control={control}
          render={({ field: { value, onChange } }) => (
            <MultiSelect
              label={`${t('vehicleForm.labels.color')} ${opt}`}
              options={utils.colorOptions}
              value={value ? [value] : []}
              onChange={(selected) => onChange(selected[0] || '')}
              onClear={() => onChange('')}
              placeholder={t('vehicleForm.placeholders.color')}
              searchPlaceholder={t('vehicleForm.placeholders.colorSearch')}
              clearable
              searchable
              error={errors?.basicInfo?.color?.message}
            />
          )}
        />

        {/* Status - Required (only for new vehicles) */}
        {!isEditMode && (
          <Controller
            control={control}
            name="basicInfo.status"
            render={({ field: { onChange, value } }) => (
              <SelectDropdown
                returnType="string"
                name="status"
                label={`${t('vehicleForm.labels.status')} ${req}`}
                options={utils.statusOptions}
                selectedKeys={value ? [value] : []}
                value={value}
                onChange={onChange}
                errorMessage={errors?.basicInfo?.status?.message}
              />
            )}
          />
        )}
      </div>
    </div>
  );
}
