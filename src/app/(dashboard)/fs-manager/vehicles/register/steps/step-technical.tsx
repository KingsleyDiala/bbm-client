'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import cn from '@/utils/class-names';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import type { FullVehicleSchemaType, VehicleFormUtils } from '../types';
import MultiSelect from '@/components/ui/multi-select';
import QuantityInput from '@/components/ui/quantity-input';
import { useCommonTranslation } from '@/hooks/use-translation';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

interface StepTechnicalProps {
  className?: string;
  utils: VehicleFormUtils;
}

export default function StepTechnical({
  className,
  utils,
}: StepTechnicalProps) {
  const { t } = useCommonTranslation();
  const {
    register,
    control,
    trigger,
    formState: { errors },
  } = useFormContext<FullVehicleSchemaType>();

  const opt = t('vehicleForm.optional');
  const req = t('vehicleForm.required');

  return (
    <div className={cn('flex flex-1 flex-col space-y-6', className)}>
      {/* Section Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          {t('vehicleForm.sections.technical')}
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          {t('vehicleForm.sections.technicalDesc')}
        </p>
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Transmission - Required */}
        <Controller
          control={control}
          name="technical.transmission"
          render={({ field: { onChange, value } }) => (
            <SelectDropdown
              returnType="string"
              name="transmission"
              label={`${t('vehicleForm.labels.transmission')} ${req}`}
              options={utils.transmissionOptions}
              selectedKeys={value ? [value] : []}
              value={value}
              onChange={onChange}
              errorMessage={errors?.technical?.transmission?.message}
            />
          )}
        />

        {/* Fuel Type - Optional */}
        <Controller
          name="technical.fuel_type"
          control={control}
          render={({ field: { value, onChange } }) => (
            <MultiSelect
              label={`${t('vehicleForm.labels.fuelType')} ${opt}`}
              options={utils.fuelTypeOptions.map((o) => ({
                name: o.name,
                label: o.name,
                value: o.value,
              }))}
              value={value ? [value] : []}
              onChange={(selected) => onChange(selected[0] || '')}
              onClear={() => onChange('')}
              placeholder={t('vehicleForm.placeholders.fuelType')}
              searchPlaceholder={t('vehicleForm.placeholders.fuelTypeSearch')}
              clearable
              searchable
              error={errors?.technical?.fuel_type?.message}
            />
          )}
        />

        {/* VIN - Optional */}
        <Input
          maxLength={17}
          autoComplete="off"
          type="text"
          label={`${t('vehicleForm.labels.vin')} ${opt}`}
          placeholder={t('vehicleForm.placeholders.vin')}
          color="primary"
          {...register('technical.vin')}
          onBlur={() => trigger('technical.vin')}
          error={errors?.technical?.vin?.message}
        />

        {/* Chassis Number - Optional */}
        <Input
          maxLength={20}
          label={`${t('vehicleForm.labels.chassisNo')} ${opt}`}
          placeholder={t('vehicleForm.placeholders.chassisNo')}
          {...register('technical.chassis_no')}
          onBlur={() => trigger('technical.chassis_no')}
          type="number"
          color="primary"
          autoComplete="off"
          error={errors?.technical?.chassis_no?.message}
        />

        {/* Current Mileage - Optional */}
        <Input
          maxLength={20}
          label={`${t('vehicleForm.labels.currentMileage')} ${opt}`}
          placeholder={t('vehicleForm.placeholders.mileage')}
          {...register('technical.current_millage')}
          onBlur={() => trigger('technical.current_millage')}
          type="number"
          autoComplete="off"
          color="primary"
          error={errors?.technical?.current_millage?.message}
        />

        {/* Seats - Optional */}
        <Controller
          name="technical.seats"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => (
            <QuantityInput
              name="seats"
              label={`${t('vehicleForm.labels.seats')} ${opt}`}
              defaultValue={value ? Number(value) : 1}
              min={1}
              minDecrement={1}
              incrementBy={1}
              onChange={(val) => onChange(val?.toString() || '')}
              onBlur={onBlur}
              error={errors?.technical?.seats?.message}
            />
          )}
        />
      </div>
    </div>
  );
}
