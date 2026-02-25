'use client';

import { Controller, useFormContext } from 'react-hook-form';
import cn from '@/utils/class-names';
import dynamic from 'next/dynamic';
import QuillLoader from '@/components/loader/quill-loader';
import type { FullVehicleSchemaType, VehicleFormUtils } from '../types';
import MultiSelect from '@/components/ui/multi-select';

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
  const {
    control,
    formState: { errors },
  } = useFormContext<FullVehicleSchemaType>();

  return (
    <div className={cn('space-y-6', className)}>
      {/* Section Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Zuweisung</h3>
        <p className="mt-1 text-sm text-gray-500">
          Weisen Sie das Fahrzeug Klassen und Fahrlehrern zu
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
                label="Klassen *"
                placeholder="Klasse auswählen"
                options={utils.classOptions.map((opt) => ({
                  name: opt.name,
                  label: opt.name,
                  value: opt.value,
                  ...(opt.category && { category: opt.category }),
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
                label="Fahrlehrer (optional)"
                placeholder="Fahrlehrer auswählen"
                options={utils.instructorOptions.map((opt) => ({
                  name: opt.name,
                  label: opt.name,
                  value: opt.value,
                  ...(opt.avatar && { avatar: opt.avatar }),
                  ...(opt.email && { email: opt.email }),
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
                label="Filialen (optional)"
                placeholder="Filiale auswählen"
                options={utils.branchOptions.map((opt) => ({
                  name: opt.name,
                  label: opt.name,
                  value: opt.value,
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
                label="Wartungsnotizen (optional)"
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
