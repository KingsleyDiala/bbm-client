'use client';

import { Controller, useFormContext } from 'react-hook-form';
import cn from '@/utils/class-names';
import dynamic from 'next/dynamic';
import QuillLoader from '@/components/loader/quill-loader';
import type { FullVehicleSchemaType, VehicleFormUtils } from '../types';
import MultiSelect from '@/components/ui/multi-select';
import { useCommonTranslation } from '@/hooks/use-translation';

const QuillEditor = dynamic(() => import('@/components/ui/quill-editor'), {
  ssr: false,
  loading: () => <QuillLoader className="col-span-full h-[143px]" />,
});

interface StepAssignmentProps {
  className?: string;
  utils: VehicleFormUtils;
}

export default function StepAssignment({
  className,
  utils,
}: StepAssignmentProps) {
  const { t } = useCommonTranslation();
  const {
    control,
    formState: { errors },
  } = useFormContext<FullVehicleSchemaType>();

  const opt = t('vehicleForm.optional');
  const req = t('vehicleForm.required');

  return (
    <div className={cn('flex flex-1 flex-col space-y-6', className)}>
      {/* Section Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          {t('vehicleForm.sections.assignment')}
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          {t('vehicleForm.sections.assignmentDesc')}
        </p>
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Classes - Required */}
        <Controller
          control={control}
          name="assignment.classes"
          render={({ field: { onChange, value, onBlur } }) => {
            const selectedValues: (string | number)[] = Array.isArray(value)
              ? value.map((v: string) => String(v))
              : [];

            return (
              <MultiSelect
                onBlur={onBlur}
                label={`${t('vehicleForm.labels.classes')} ${req}`}
                placeholder={t('vehicleForm.placeholders.classes')}
                options={utils.classOptions.map((o) => ({
                  name: o.name,
                  label: o.name,
                  value: o.value,
                  ...(o.category && { category: o.category }),
                }))}
                value={selectedValues}
                onChange={onChange}
                error={errors?.assignment?.classes?.message}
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

        {/* Instructors - Optional */}
        <Controller
          control={control}
          name="assignment.driving_instructors"
          render={({ field: { onChange, value, onBlur } }) => {
            const selectedValues: (string | number)[] = Array.isArray(value)
              ? value.map((v: string) => String(v))
              : [];

            return (
              <MultiSelect
                onBlur={onBlur}
                label={`${t('vehicleForm.labels.instructors')} ${opt}`}
                placeholder={t('vehicleForm.placeholders.instructors')}
                options={utils.instructorOptions.map((o) => ({
                  name: o.name,
                  label: o.name,
                  value: o.value,
                  ...(o.avatar && { avatar: o.avatar }),
                  ...(o.email && { email: o.email }),
                }))}
                value={selectedValues}
                onChange={onChange}
                error={errors?.assignment?.driving_instructors?.message}
                searchable
                clearable
                withCheckbox
                withChips
                multiple
              />
            );
          }}
        />

        {/* Branches - Optional */}
        <Controller
          control={control}
          name="assignment.branches"
          render={({ field: { onChange, value, onBlur } }) => {
            const selectedValues: (string | number)[] = Array.isArray(value)
              ? value.map((v: string) => String(v))
              : [];

            return (
              <MultiSelect
                onBlur={onBlur}
                label={`${t('vehicleForm.labels.branches')} ${opt}`}
                placeholder={t('vehicleForm.placeholders.branches')}
                options={utils.branchOptions.map((o) => ({
                  name: o.name,
                  label: o.name,
                  value: o.value,
                }))}
                value={selectedValues}
                onChange={onChange}
                error={errors?.assignment?.branches?.message}
                searchable
                clearable
                withCheckbox
                withChips
                multiple
              />
            );
          }}
        />

        {/* Maintenance Notes - Full Width */}
        <div className="col-span-full">
          <Controller
            name="assignment.maintenance_notes"
            control={control}
            render={({ field: { onChange, value, onBlur } }) => (
              <QuillEditor
                onBlur={onBlur}
                value={value}
                defaultValue={value}
                onChange={onChange}
                label={`${t('vehicleForm.labels.maintenanceNotes')} ${opt}`}
                className="[&_.ql-editor]:min-h-[100px]"
                labelClassName="text-sm font-medium"
                error={errors?.assignment?.maintenance_notes?.message}
              />
            )}
          />
        </div>
      </div>
    </div>
  );
}
