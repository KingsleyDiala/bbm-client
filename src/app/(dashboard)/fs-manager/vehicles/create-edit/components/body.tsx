'use client';

import React, { useState, useEffect } from 'react';
import SimpleBar from '@/components/ui/simplebar';
import { Input } from '@/components/ui/input';
import { Controller, UseFormTrigger, useWatch } from 'react-hook-form';
import useClassStore from 'store/fs-manager/master-data/class-store';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import FetchingError from '@/components/errors/content-fetching';
import type { SelectOption } from './container';
import SelectLoader from '@/components/loader/select-loader';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useTranslations } from 'next-intl';
import { DatePicker } from '@/components/ui/datepicker';
import { registerLocale } from 'react-datepicker';
import { de, enUS } from 'date-fns/locale';
import dynamic from 'next/dynamic';
import cn from '@/utils/class-names';
import QuantityInput from '@/components/ui/quantity-input';
import MoneyInput from '@/components/ui/money-input';
import MultiSelect from '@/components/ui/multi-select';
import QuillEditor from '@/components/ui/quill-editor';
import { useDebounce } from '@/hooks/use-debounce';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';

registerLocale('de', de);
registerLocale('en', enUS);

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

interface BodyProps {
  register: any;
  control: any;
  trigger: UseFormTrigger<{
    name: string;
    license_plate: string;
    chassis_no: string;
    transmission: string;
    current_millage?: string;
    status: string;
    classes: string[];
    driving_instructors?: string[] | undefined;
    brand?: string;
    model?: string;
    vehicle_type?: string;
    year?: string;
    color?: string;
    vin?: string;
    fuel_type?: string;
    seats?: string;
    registration_date?: string;
    next_inspection_date?: string;
    insurance_expiry?: string;
    purchase_date?: string;
    purchase_price?: string;
    maintenance_notes?: string;
  }>;
  errors: any;
  isEditMode?: boolean;
  excludeVehicleId?: string;
  utils:
    | {
        classOptions: SelectOption[];
        instructorOptions: SelectOption[];
        brandOptions: SelectOption[];
        statusOptions: SelectOption[];
        transmissionOptions: SelectOption[];
        fuelTypeOptions: SelectOption[];
        colorOptions: SelectOption[];
      }
    | undefined
    | null;
}

const Body: React.FC<BodyProps> = ({
  register,
  control,
  errors,
  utils,
  trigger,
  isEditMode = false,
  excludeVehicleId,
}) => {
  const { t: tCommon } = useCommonTranslation();
  const tForms = useTranslations('forms');
  // Instantiate store
  const classStore = useClassStore();

  // Debounced license plate duplicate check
  const licensePlateValue = useWatch({ control, name: 'license_plate' });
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
              ? tCommon('vehicleValidation.licensePlateInUse')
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
  }, [debouncedPlate, excludeVehicleId, tCommon]);

  const isDataLoading = classStore.isClassLoading;
  const isLoadingError = classStore.classError;

  // Render loading spinner if data is still loading
  if (isDataLoading) {
    return (
      <div className="min-h-0 flex-1 overflow-hidden">
        <div className="flex h-full w-full items-center justify-center pb-8 pt-7">
          <LoadingSpinner label={tCommon('loadingStates.loading')} />
        </div>
      </div>
    );
  }

  // Render error message if data fetching fails
  if (isLoadingError) {
    return (
      <div className="min-h-0 flex-1 overflow-hidden">
        <div className="flex h-full w-full items-center justify-center">
          <FetchingError />
        </div>
      </div>
    );
  }

  // Render Skeleton Loader if no data is available
  if (!utils) {
    return (
      <div className="min-h-0 flex-1 overflow-hidden">
        <SimpleBar className="h-full w-full pb-8 pt-7">
          <div className="flex flex-col gap-6 text-gray-700">
            <InputSkeleton numberOfItems={6} />
          </div>
        </SimpleBar>
      </div>
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-hidden">
      <SimpleBar className="h-full w-full pb-8 pt-7">
        <div className="grid grid-cols-1 gap-x-4 gap-y-6 text-gray-700 md:grid-cols-2 ">
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, value } }) => (
              <Input
                maxLength={100}
                autoComplete="off"
                type="text"
                color="primary"
                label={`${tForms('labels.vehicleName')} *`}
                labelClassName="text-sm font-medium"
                placeholder={tForms('placeholders.enterVehicleName')}
                className="col-span-full"
                onChange={onChange}
                value={value}
                onBlur={() => trigger('name')}
                error={errors?.name?.message}
              />
            )}
          />

          <Input
            maxLength={20}
            autoComplete="off"
            color="primary"
            type="text"
            label={`${tForms('labels.licensePlate')} *`}
            labelClassName="text-sm font-medium"
            placeholder={tForms('placeholders.enterLicensePlate')}
            className="col-span-full"
            {...register('license_plate')}
            onBlur={() => trigger('license_plate')}
            error={
              errors?.license_plate?.message ||
              plateError ||
              (isCheckingPlate
                ? tCommon('vehicleValidation.checkingLicensePlate')
                : undefined)
            }
          />

          {/* Basic Vehicle Information */}
          <Controller
            control={control}
            name="brand"
            render={({ field: { onChange, value, onBlur } }) => (
              <MultiSelect
                onBlur={onBlur}
                label={`${tForms('labels.brand')} (optional)`}
                placeholder="Select brand"
                options={utils.brandOptions.map((opt) => ({
                  name: opt.name,
                  label: opt.name,
                  value: opt.value,
                }))}
                value={value ? [value] : []}
                onChange={(selected) => onChange(selected[0] || '')}
                error={errors?.brand?.message}
                searchable
                clearable
              />
            )}
          />

          <Input
            maxLength={50}
            autoComplete="off"
            type="text"
            label={`${tForms('labels.model')} (optional)`}
            labelClassName="text-sm font-medium"
            placeholder="e.g., C-Class"
            color="primary"
            {...register('model')}
            onBlur={() => trigger('model')}
            error={errors?.model?.message}
          />

          <Controller
            control={control}
            name="vehicle_type"
            render={({ field: { onChange, value } }) => (
              <SelectDropdown
                returnType="string"
                name="vehicle_type"
                label={`${tForms('labels.vehicleType')} (optional)`}
                options={[
                  {
                    name: tForms('vehicleTypes.sedan'),
                    label: tForms('vehicleTypes.sedan'),
                    value: 'Sedan',
                  },
                  {
                    name: tForms('vehicleTypes.suv'),
                    label: tForms('vehicleTypes.suv'),
                    value: 'Suv',
                  },
                  {
                    name: tForms('vehicleTypes.coupe'),
                    label: tForms('vehicleTypes.coupe'),
                    value: 'Coupe',
                  },
                  {
                    name: tForms('vehicleTypes.convertible'),
                    label: tForms('vehicleTypes.convertible'),
                    value: 'Convertible',
                  },
                  {
                    name: tForms('vehicleTypes.hatchback'),
                    label: tForms('vehicleTypes.hatchback'),
                    value: 'Hatchback',
                  },
                  {
                    name: tForms('vehicleTypes.wagon'),
                    label: tForms('vehicleTypes.wagon'),
                    value: 'Wagon',
                  },
                  {
                    name: tForms('vehicleTypes.van'),
                    label: tForms('vehicleTypes.van'),
                    value: 'Van',
                  },
                  {
                    name: tForms('vehicleTypes.truck'),
                    label: tForms('vehicleTypes.truck'),
                    value: 'Truck',
                  },
                  {
                    name: tForms('vehicleTypes.motorcycle'),
                    label: tForms('vehicleTypes.motorcycle'),
                    value: 'Motorcycle',
                  },
                ]}
                selectedKeys={value ? [value] : []}
                value={value}
                onChange={onChange}
                errorMessage={errors?.vehicle_type?.message}
              />
            )}
          />

          <Controller
            name="year"
            control={control}
            render={({ field: { value, onChange, onBlur } }) => {
              // Generate year options from 1900 to current year + 2
              const currentYear = new Date().getFullYear();
              const years = Array.from(
                { length: currentYear - 1899 + 2 },
                (_, i) => (currentYear + 2 - i).toString()
              );

              return (
                <MultiSelect
                  onBlur={onBlur}
                  label={`${tForms('labels.year')} (optional)`}
                  placeholder={tForms('placeholders.selectDate')}
                  options={years.map((year) => ({
                    name: year,
                    label: year,
                    value: year,
                  }))}
                  value={value ? [value] : []}
                  onChange={(selected) => onChange(selected[0] || '')}
                  error={errors?.year?.message}
                  searchable
                  clearable
                />
              );
            }}
          />

          <Controller
            name="color"
            control={control}
            render={({ field: { value, onChange } }) => (
              <MultiSelect
                label={`${tForms('labels.color')} (optional)`}
                options={utils?.colorOptions || []}
                value={value ? [value] : []}
                onChange={(selected) => onChange(selected[0] || '')}
                onClear={() => onChange('')}
                placeholder={tForms('placeholders.selectColor')}
                searchPlaceholder={tForms('placeholders.searchColor')}
                clearable
                searchable
                error={errors?.color?.message}
              />
            )}
          />

          <Input
            maxLength={17}
            autoComplete="off"
            type="text"
            label={`${tForms('labels.vin')} (optional)`}
            labelClassName="text-sm font-medium"
            placeholder="17-character VIN"
            color="primary"
            {...register('vin')}
            onBlur={() => trigger('vin')}
            error={errors?.vin?.message}
          />

          <Input
            maxLength={20}
            label={`${tForms('labels.chassisNumber')} (optional)`}
            placeholder={tForms('placeholders.enterChassisNumber')}
            {...register('chassis_no')}
            onBlur={() => trigger('chassis_no')}
            type="number"
            color="primary"
            autoComplete="off"
            error={errors.chassis_no?.message as string}
          />

          <Input
            maxLength={20}
            label={`${tForms('labels.currentMileage')} (optional)`}
            placeholder={tForms('placeholders.enterMileage')}
            {...register('current_millage')}
            onBlur={() => trigger('current_millage')}
            type="number"
            autoComplete="off"
            color="primary"
            error={errors.current_millage?.message as string}
          />

          <Controller
            name="fuel_type"
            control={control}
            render={({ field: { value, onChange } }) => (
              <MultiSelect
                label={`${tForms('labels.fuelType')} (optional)`}
                options={utils?.fuelTypeOptions || []}
                value={value ? [value] : []}
                onChange={(selected) => onChange(selected[0] || '')}
                onClear={() => onChange('')}
                placeholder={tForms('placeholders.selectFuelType')}
                searchPlaceholder={tForms('placeholders.searchFuelType')}
                clearable
                searchable
                error={errors?.fuel_type?.message}
              />
            )}
          />

          <Controller
            name="seats"
            control={control}
            render={({ field: { value, onChange, onBlur } }) => (
              <QuantityInput
                name="seats"
                label={`${tForms('labels.seats')} (optional)`}
                defaultValue={value ? Number(value) : 1}
                min={1}
                minDecrement={1}
                incrementBy={1}
                onChange={(val) => onChange(val?.toString() || '')}
                onBlur={onBlur}
                error={errors?.seats?.message}
              />
            )}
          />

          {!isEditMode && (
            <Controller
              control={control}
              name="status"
              render={({ field: { onChange, value } }) => (
                <SelectDropdown
                  returnType="string"
                  name="status"
                  label={`${tForms('labels.status')} *`}
                  options={utils.statusOptions}
                  selectedKeys={[value]}
                  value={value}
                  onChange={onChange}
                  errorMessage={errors?.status?.message}
                />
              )}
            />
          )}

          <Controller
            control={control}
            name="transmission"
            render={({ field: { onChange, value } }) => (
              <SelectDropdown
                returnType="string"
                name="transmission"
                label="Getriebe *"
                options={utils.transmissionOptions}
                selectedKeys={[value]}
                value={value}
                onChange={onChange}
                errorMessage={errors?.transmission?.message}
              />
            )}
          />

          {/* Date Fields */}
          <Controller
            name="registration_date"
            control={control}
            render={({ field: { value, onChange, onBlur } }) => (
              <DatePicker
                locale={'de'}
                selected={value ? new Date(value) : null}
                inputProps={{
                  label: `${tForms('labels.registrationDate')} (optional)`,
                  labelClassName: 'text-sm font-medium',
                }}
                placeholderText={tForms('placeholders.selectDate')}
                dateFormat="dd.MM.yyyy"
                onChange={(date) =>
                  onChange(
                    date && !Array.isArray(date)
                      ? date.toISOString().split('T')[0]
                      : ''
                  )
                }
                onBlur={onBlur}
                showYearDropdown
                scrollableYearDropdown
                showMonthDropdown
                scrollableMonthYearDropdown
                yearDropdownItemNumber={40}
                error={errors?.registration_date?.message}
                calendarClassName="!z-50"
              />
            )}
          />

          <Controller
            name="next_inspection_date"
            control={control}
            render={({ field: { value, onChange, onBlur } }) => (
              <DatePicker
                locale={'de'}
                selected={value ? new Date(value) : null}
                inputProps={{
                  label: `${tForms('labels.nextInspection')} (optional)`,
                  labelClassName: 'text-sm font-medium',
                }}
                placeholderText={tForms('placeholders.selectDate')}
                dateFormat="dd.MM.yyyy"
                onChange={(date) =>
                  onChange(
                    date && !Array.isArray(date)
                      ? date.toISOString().split('T')[0]
                      : ''
                  )
                }
                onBlur={onBlur}
                showYearDropdown
                scrollableYearDropdown
                showMonthDropdown
                scrollableMonthYearDropdown
                yearDropdownItemNumber={40}
                error={errors?.next_inspection_date?.message}
                calendarClassName="!z-50"
              />
            )}
          />

          <Controller
            name="insurance_expiry"
            control={control}
            render={({ field: { value, onChange, onBlur } }) => (
              <DatePicker
                locale={'de'}
                selected={value ? new Date(value) : null}
                inputProps={{
                  label: `${tForms('labels.insuranceExpiry')} (optional)`,
                  labelClassName: 'text-sm font-medium',
                }}
                placeholderText={tForms('placeholders.selectDate')}
                dateFormat="dd.MM.yyyy"
                onChange={(date) =>
                  onChange(
                    date && !Array.isArray(date)
                      ? date.toISOString().split('T')[0]
                      : ''
                  )
                }
                onBlur={onBlur}
                showYearDropdown
                scrollableYearDropdown
                showMonthDropdown
                scrollableMonthYearDropdown
                yearDropdownItemNumber={40}
                error={errors?.insurance_expiry?.message}
                calendarClassName="!z-50"
              />
            )}
          />

          <Controller
            name="purchase_date"
            control={control}
            render={({ field: { value, onChange, onBlur } }) => (
              <DatePicker
                locale={'de'}
                selected={value ? new Date(value) : null}
                inputProps={{
                  label: `${tForms('labels.purchaseDate')} (optional)`,
                  labelClassName: 'text-sm font-medium',
                }}
                placeholderText={tForms('placeholders.selectDate')}
                dateFormat="dd.MM.yyyy"
                onChange={(date) =>
                  onChange(
                    date && !Array.isArray(date)
                      ? date.toISOString().split('T')[0]
                      : ''
                  )
                }
                onBlur={onBlur}
                showYearDropdown
                scrollableYearDropdown
                showMonthDropdown
                scrollableMonthYearDropdown
                yearDropdownItemNumber={40}
                error={errors?.purchase_date?.message}
                calendarClassName="!z-50"
              />
            )}
          />

          <Controller
            name="purchase_price"
            control={control}
            render={({ field: { value, onChange, onBlur } }) => (
              <MoneyInput
                label={`${tForms('labels.purchasePrice')} (optional)`}
                value={value ? parseFloat(value) : undefined}
                onValueChange={(val) => onChange(val?.toString() || '')}
                onBlur={onBlur}
                errorMessage={errors?.purchase_price?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="classes"
            render={({ field: { onChange, value, onBlur } }) => {
              // Convert the value to array of values if needed
              const selectedValues: (string | number)[] = Array.isArray(value)
                ? value.map((v: any) => String(v))
                : [];

              return (
                <MultiSelect
                  onBlur={onBlur}
                  label={`${tForms('labels.classes')} *`}
                  placeholder={tForms('placeholders.selectClass')}
                  options={utils.classOptions.map((opt) => ({
                    name: opt.name,
                    label: opt.name,
                    value: opt.value,
                    ...(opt.category && { category: opt.category }),
                  }))}
                  value={selectedValues}
                  onChange={onChange}
                  error={errors?.classes?.message}
                  searchable
                  clearable
                  withCheckbox
                  withChips
                  withSection
                  multiple
                />
              );
            }}
          />

          <Controller
            control={control}
            name="driving_instructors"
            render={({ field: { onChange, value, onBlur } }) => {
              // Convert the value to array of values if needed
              const selectedValues: (string | number)[] = Array.isArray(value)
                ? value.map((v: any) => String(v))
                : [];

              return (
                <MultiSelect
                  onBlur={onBlur}
                  label={`${tForms('labels.instructors')} (optional)`}
                  placeholder={tForms('placeholders.selectInstructors')}
                  options={utils.instructorOptions.map((opt) => ({
                    name: opt.name,
                    label: opt.name,
                    value: opt.value,
                    ...(opt.avatar && { avatar: opt.avatar }),
                    ...(opt.email && { email: opt.email }),
                  }))}
                  value={selectedValues}
                  onChange={onChange}
                  error={errors?.driving_instructors?.message}
                  searchable
                  clearable
                  withCheckbox
                  withChips
                  multiple
                  className={cn(!isEditMode && 'col-span-full')}
                />
              );
            }}
          />

          {/* Maintenance Notes - Full Width */}
          <div className="col-span-full">
            <Controller
              name="maintenance_notes"
              control={control}
              render={({ field: { onChange, value, onBlur } }) => (
                <QuillEditor
                  onBlur={onBlur}
                  value={value}
                  defaultValue={value}
                  onChange={onChange}
                  label={`${tForms('labels.maintenanceNotes')} (optional)`}
                  className="[&_.ql-editor]:min-h-[100px]"
                  labelClassName="text-sm font-medium"
                  error={errors?.maintenance_notes?.message}
                />
              )}
            />
          </div>
        </div>
      </SimpleBar>
    </div>
  );
};

export default Body;

interface SelectLoaderProps {
  numberOfItems?: number;
}

// Render Skeleton Loader
const InputSkeleton: React.FC<SelectLoaderProps> = ({ numberOfItems = 1 }) => {
  return (
    <>
      {[...Array(numberOfItems)].map((_, index) => (
        <SelectLoader key={index} />
      ))}
    </>
  );
};
