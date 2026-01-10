'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import cn from '@/utils/class-names';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import QuillLoader from '@/components/loader/quill-loader';
import type { FullInstructorSchemaType } from '../types';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import { TClass } from '@/data/api/helper/fahrschule/class';
import { useMemo } from 'react';

const QuillEditor = dynamic(() => import('@/components/ui/quill-editor'), {
  ssr: false,
  loading: () => <QuillLoader className="col-span-full h-[143px]" />,
});

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

interface StepTrainingProps {
  className?: string;
  vehicles?: TVehicle[];
  classes?: TClass[];
}

interface SelectOption {
  value: string;
  name: string;
  category?: string;
  [key: string]: unknown;
}

export default function StepTraining({
  className,
  vehicles = [],
  classes = [],
}: StepTrainingProps) {
  const t = useTranslations('common.instructorRegistration.steps.training');
  const {
    control,
    formState: { errors },
  } = useFormContext<FullInstructorSchemaType>();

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

  const vehicleOptions: SelectOption[] = useMemo(
    () =>
      vehicles.map((item) => ({
        value: item.id,
        name: item.name,
      })),
    [vehicles]
  );

  return (
    <div className={cn('space-y-6', className)}>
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
          render={({ field: { onChange, value } }) => (
            <SelectDropdown
              options={classOptions}
              label={`${t('fields.classes')} *`}
              name="classes"
              withCheckBox
              withChips
              value={value}
              onChange={onChange}
              selectedKeys={value}
              errorMessage={errors?.training?.classes?.message}
              withSection
              returnType="array"
              selectionMode="multiple"
            />
          )}
        />

        {/* Vehicles */}
        <Controller
          name="training.vehicles"
          control={control}
          render={({ field: { onChange, value } }) => (
            <SelectDropdown
              options={vehicleOptions}
              label={`${t('fields.vehicles')} *`}
              name="vehicles"
              withCheckBox
              withChips
              value={value}
              onChange={onChange}
              selectedKeys={value}
              errorMessage={errors?.training?.vehicles?.message}
              returnType="array"
              multiple
              selectionMode="multiple"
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
      </div>
    </div>
  );
}
