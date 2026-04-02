'use client';

import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import cn from '@/utils/class-names';
import dynamic from 'next/dynamic';
import QuillLoader from '@/components/loader/quill-loader';
import MultiSelect from '@/components/ui/multi-select';
import { DatePicker } from '@/components/ui/datepicker';
import { Input } from 'rizzui';
import SwitchComponent from '@/components/ui/switch-component';
import type { FullInstructorSchemaType } from '../types';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import { TClass } from '@/data/api/helper/fahrschule/class';
import { TBranch } from '@/data/api/helper/fahrschule/branch';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import toast from 'react-hot-toast';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack';
import { Button } from 'rizzui';

const QuillEditor = dynamic(() => import('@/components/ui/quill-editor'), {
  ssr: false,
  loading: () => <QuillLoader className="col-span-full h-[143px]" />,
});

interface StepTrainingProps {
  className?: string;
  vehicles?: TVehicle[];
  classes?: TClass[];
  branches?: TBranch[];
  instructorId?: string;
}

interface SelectOption {
  value: string;
  name: string;
  category?: string;
  [key: string]: unknown;
}

// Warning modal content for vehicles already assigned to other instructors
function VehicleAssignmentWarning({
  vehicleNames,
  instructorNames,
  onConfirm,
  onCancel,
  tCommon,
}: {
  vehicleNames: string;
  instructorNames: string;
  onConfirm: () => void;
  onCancel: () => void;
  tCommon: (key: string, values?: Record<string, string>) => string;
}) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">
        {tCommon('instructorVehicleAssignment.vehicleAlreadyAssigned')}
      </h3>
      <p className="text-sm text-gray-600">
        {tCommon(
          'instructorVehicleAssignment.vehicleAlreadyAssignedDescription',
          { vehicle: vehicleNames, instructors: instructorNames }
        )}
      </p>
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="outline" onClick={onCancel}>
          {tCommon('instructorVehicleAssignment.cancelAssignment')}
        </Button>
        <Button color="primary" onClick={onConfirm}>
          {tCommon('instructorVehicleAssignment.continueAssignment')}
        </Button>
      </div>
    </div>
  );
}

export default function StepTraining({
  className,
  vehicles = [],
  classes = [],
  branches = [],
  instructorId,
}: StepTrainingProps) {
  const t = useTranslations('common.instructorRegistration.steps.training');
  const tCommon = useTranslations('common') as (
    key: string,
    values?: Record<string, string>
  ) => string;
  const {
    control,
    formState: { errors },
    setValue,
  } = useFormContext<FullInstructorSchemaType>();
  const { openModal, closeModal } = useStackedModal();

  // Watch selected classes to filter vehicles
  const selectedClasses = useWatch({ control, name: 'training.classes' });
  const selectedVehicles = useWatch({ control, name: 'training.vehicles' });
  const prevSelectedClassesRef = useRef<string[]>(selectedClasses || []);

  // Convert branches to select options
  const branchOptions = useMemo(
    () =>
      branches
        .filter((b) => b.is_active)
        .map((branch) => ({
          value: branch.id,
          name: branch.name,
          description: [branch.address, branch.postcode, branch.city]
            .filter(Boolean)
            .join(', '),
        })),
    [branches]
  );

  // Convert data to select options
  const classOptions: SelectOption[] = useMemo(
    () =>
      classes.map((item) => ({
        value: item.id,
        name: item.name,
        category: item.category,
      })),
    [classes]
  );

  // Filter vehicles by selected classes
  const vehicleOptions: SelectOption[] = useMemo(() => {
    const selectedClassSet = new Set(selectedClasses || []);

    return vehicles
      .filter((v) => {
        // If no classes selected, show all vehicles
        if (selectedClassSet.size === 0) return true;
        // If vehicle has no classes assigned, still show it
        if (!v.classes || v.classes.length === 0) return true;
        // Show only vehicles that share at least one class with instructor
        return v.classes.some((c) => selectedClassSet.has(c.id));
      })
      .map((item) => ({
        value: item.id,
        name: item.name,
      }));
  }, [vehicles, selectedClasses]);

  // Auto-deselect vehicles that no longer match when classes change
  useEffect(() => {
    const prevClasses = prevSelectedClassesRef.current;
    const currentClasses = selectedClasses || [];
    prevSelectedClassesRef.current = currentClasses;

    // Only run when classes actually change (not on initial mount)
    if (prevClasses.length === 0 && currentClasses.length === 0) return;
    if (JSON.stringify(prevClasses) === JSON.stringify(currentClasses)) return;

    if (!selectedVehicles || selectedVehicles.length === 0) return;

    const selectedClassSet = new Set(currentClasses);
    // If instructor cleared all classes, don't remove vehicles
    if (selectedClassSet.size === 0) return;

    const validVehicleIds = new Set(vehicleOptions.map((opt) => opt.value));
    const removedVehicles = selectedVehicles.filter(
      (id: string) => !validVehicleIds.has(id)
    );

    if (removedVehicles.length > 0) {
      const remaining = selectedVehicles.filter((id: string) =>
        validVehicleIds.has(id)
      );
      setValue('training.vehicles', remaining, { shouldValidate: true });

      // Show toast for each removed vehicle
      removedVehicles.forEach((id: string) => {
        const vehicle = vehicles.find((v) => v.id === id);
        if (vehicle) {
          toast(
            tCommon('instructorVehicleAssignment.vehicleRemovedClassMismatch', {
              vehicle: vehicle.name,
            }),
            { icon: '⚠️' }
          );
        }
      });
    }
  }, [
    selectedClasses,
    selectedVehicles,
    vehicleOptions,
    vehicles,
    setValue,
    tCommon,
  ]);

  // Handle vehicle change with instructor assignment warning
  const handleVehicleChange = useCallback(
    (newValue: string[], currentValue: string[]) => {
      const addedIds = newValue.filter((id) => !currentValue?.includes(id));

      // Check for vehicles with existing instructor assignments
      const vehiclesWithInstructors = addedIds
        .map((id) => vehicles.find((v) => v.id === id))
        .filter((v): v is TVehicle => {
          if (!v) return false;
          const otherInstructors = v.driving_instructors?.filter(
            (inst) => inst.id !== instructorId
          );
          return otherInstructors !== undefined && otherInstructors.length > 0;
        });

      if (vehiclesWithInstructors.length > 0) {
        const vehicleNames = vehiclesWithInstructors
          .map((v) => v.name)
          .join(', ');
        const instructorNames = Array.from(
          new Set(
            vehiclesWithInstructors.flatMap(
              (v) =>
                v.driving_instructors
                  ?.filter((inst) => inst.id !== instructorId)
                  .map((inst) => `${inst.first_name} ${inst.last_name}`) || []
            )
          )
        ).join(', ');

        openModal(
          <VehicleAssignmentWarning
            vehicleNames={vehicleNames}
            instructorNames={instructorNames}
            tCommon={tCommon}
            onConfirm={() => {
              setValue('training.vehicles', newValue, {
                shouldValidate: true,
              });
              closeModal();
            }}
            onCancel={() => {
              closeModal();
            }}
          />,
          { size: 'sm' }
        );
        return false; // Don't update value yet — modal will handle it
      }

      return true; // Allow normal update
    },
    [vehicles, instructorId, openModal, closeModal, setValue, tCommon]
  );

  return (
    <div className={cn('flex flex-1 flex-col space-y-6', className)}>
      {/* Section Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">{t('title')}</h3>
        <p className="mt-1 text-sm text-gray-500">{t('description')}</p>
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Classes */}
        <Controller
          name="training.classes"
          control={control}
          render={({ field: { onChange, value, onBlur } }) => {
            const selectedValues: (string | number)[] = Array.isArray(value)
              ? value.map((v: string) => String(v))
              : [];

            return (
              <MultiSelect
                onBlur={onBlur}
                label={`${t('fields.classes')} *`}
                placeholder={t('fields.classes')}
                options={classOptions.map((opt) => ({
                  name: opt.name,
                  label: opt.name,
                  value: opt.value,
                  ...(opt.category && { category: opt.category }),
                }))}
                value={selectedValues}
                onChange={onChange}
                error={errors?.training?.classes?.message}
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

        {/* Vehicles */}
        <Controller
          name="training.vehicles"
          control={control}
          render={({ field: { onChange, value, onBlur } }) => {
            const selectedValues: (string | number)[] = Array.isArray(value)
              ? value.map((v: string) => String(v))
              : [];

            return (
              <MultiSelect
                onBlur={onBlur}
                label={`${t('fields.vehicles')} *`}
                placeholder={t('fields.vehicles')}
                options={vehicleOptions.map((opt) => ({
                  name: opt.name,
                  label: opt.name,
                  value: opt.value,
                }))}
                value={selectedValues}
                onChange={(newValue) => {
                  const arr = newValue.map(String);
                  const current = Array.isArray(value) ? value : [];
                  const shouldUpdate = handleVehicleChange(arr, current);
                  if (shouldUpdate) {
                    onChange(newValue);
                  }
                }}
                error={errors?.training?.vehicles?.message}
                searchable
                clearable
                withCheckbox
                withChips
                multiple
              />
            );
          }}
        />

        {/* Branches */}
        <Controller
          name="training.branch_ids"
          control={control}
          render={({ field: { onChange, value, onBlur } }) => {
            const selectedValues: (string | number)[] = Array.isArray(value)
              ? value.map((v: string) => String(v))
              : [];
            return (
              <MultiSelect
                onBlur={onBlur}
                label={t('fields.branch')}
                placeholder={t('fields.branch')}
                options={branchOptions.map((opt) => ({
                  name: opt.name,
                  label: opt.name,
                  value: opt.value,
                  description: opt.description,
                }))}
                value={selectedValues}
                onChange={onChange}
                searchable
                clearable
                withCheckbox
                withChips
                multiple
              />
            );
          }}
        />

        {/* Active Since */}
        <Controller
          name="training.active_since"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => (
            <DatePicker
              locale="de"
              selected={value}
              inputProps={{ label: t('fields.activeSince') }}
              placeholderText={tCommon('forms.placeholders.selectDate')}
              dateFormat="dd.MM.yyyy"
              onChange={onChange}
              onBlur={onBlur}
              isClearable
            />
          )}
        />

        {/* Active Till */}
        <Controller
          name="training.active_till"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => (
            <DatePicker
              locale="de"
              selected={value}
              inputProps={{ label: t('fields.activeTill') }}
              placeholderText={tCommon('forms.placeholders.selectDate')}
              dateFormat="dd.MM.yyyy"
              onChange={onChange}
              onBlur={onBlur}
              isClearable
            />
          )}
        />

        {/* Also Active At */}
        <Controller
          name="training.also_active_at"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.secondaryLocation')}
              placeholder={t('fields.secondaryLocation')}
              maxLength={50}
              error={errors?.training?.also_active_at?.message}
            />
          )}
        />

        {/* Additional Info */}
        <Controller
          control={control}
          name="training.additional_info"
          render={({ field: { onChange, value } }) => (
            <QuillEditor
              value={value}
              onChange={onChange}
              label={t('fields.additionalInfo')}
              className="col-span-full [&_.ql-editor]:min-h-[100px]"
              labelClassName="font-medium text-gray-700 mb-1.5"
            />
          )}
        />

        {/* Website Visibility */}
        <div className="col-span-full rounded-lg border border-gray-200 p-4">
          <Controller
            control={control}
            name="training.website_visible"
            render={({ field: { value, onChange, onBlur } }) => (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {t('fields.websiteVisible')}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {t('fields.websiteVisibleDescription')}
                  </p>
                </div>
                <SwitchComponent
                  name="website_visible"
                  value={value ?? false}
                  defaultSelected={value ?? false}
                  onChange={onChange}
                  onBlur={onBlur}
                />
              </div>
            )}
          />
        </div>
      </div>
    </div>
  );
}
