'use client';

import React from 'react';
import SimpleBar from '@/components/ui/simplebar';
import { Controller } from 'react-hook-form';
import useClassStore from 'store/fs-manager/master-data/class-store';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import FetchingError from '@/components/errors/content-fetching';
import type { SelectOption } from './container';
import SelectLoader from '@/components/loader/select-loader';
import dynamic from 'next/dynamic';
import { DatePicker } from '@/components/ui/datepicker';
import QuillLoader from '@/components/loader/quill-loader';
import { registerLocale } from 'react-datepicker';
import { de, enUS } from 'date-fns/locale';
import {
  useCommonTranslation,
  useFormsTranslation,
} from '@/hooks/use-translation';
import MultiSelect from '@/components/ui/multi-select';
import QuantityInput from '@/components/ui/quantity-input';

registerLocale('de', de);
registerLocale('en', enUS);

// Dynamic imports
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

interface BodyProps {
  control: any;
  errors: any;
  utils:
    | {
        typeOptions: SelectOption[];
        statusOptions: SelectOption[];
        tuvOptions: SelectOption[];
        classOptions: SelectOption[];
        branchOptions: SelectOption[];
      }
    | undefined;
}

const Body: React.FC<BodyProps> = ({
  control,
  errors,
  utils: formUtilities,
}) => {
  const { t } = useCommonTranslation();
  const { t: tForms } = useFormsTranslation();
  // Instantiate store
  const classStore = useClassStore();

  const utils = React.useMemo(() => {
    return formUtilities;
  }, [formUtilities]);

  const isDataLoading = classStore.isClassLoading;
  const isLoadingError = classStore.classError;

  // Render loading spinner if data is still loading
  if (isDataLoading) {
    return (
      <div className="relative flex h-[500px] w-full items-center justify-center pb-8 pt-7">
        <LoadingSpinner />
      </div>
    );
  }

  // Render error message if data fetching fails
  if (isLoadingError) {
    return (
      <div className=" flex h-[500px] w-full items-center justify-center">
        <FetchingError />
      </div>
    );
  }

  // Render Skeleton Loader if no data is available
  if (!utils) {
    return (
      <SimpleBar className="relative h-[500px] w-full pb-8 pt-7">
        <div className="flex flex-col gap-6 text-gray-700">
          <InputSkeleton numberOfItems={6} />
        </div>
      </SimpleBar>
    );
  }

  return (
    <SimpleBar className="relative h-[600px] w-full pb-8 pt-7">
      <div className="grid grid-cols-1 gap-x-4 gap-y-6 text-gray-700 md:grid-cols-2 ">
        <Controller
          name="date"
          control={control}
          render={({ field: { value, onChange, onBlur } }) => {
            return (
              <DatePicker
                locale={'de'}
                selected={value}
                inputProps={{
                  label: t('forms.labels.date'),
                }}
                placeholderText={t('forms.placeholders.selectDate')}
                dateFormat="dd.MM.yyyy, HH:mm aa"
                onChange={onChange}
                onBlur={onBlur}
                showYearDropdown
                showTimeSelect
                scrollableYearDropdown
                showMonthDropdown
                scrollableMonthYearDropdown
                yearDropdownItemNumber={40}
                error={errors.date?.message as string}
                className="col-span-full w-full"
              />
            );
          }}
        />
        <Controller
          name="seats_available"
          control={control}
          render={({ field: { value, onBlur, onChange } }) => {
            return (
              <QuantityInput
                defaultValue={value ?? 1}
                onBlur={onBlur}
                onChange={onChange}
                name="seats_available"
                label={`${t('forms.labels.seats')} (${tForms('optional')})`}
                error={errors?.seats_available?.message}
                min={1}
                minDecrement={1}
              />
            );
          }}
        />

        <Controller
          control={control}
          name="type"
          render={({ field: { onChange, value, onBlur } }) => (
            <SelectDropdown
              returnType="string"
              name="type"
              label={t('forms.labels.examType')}
              options={utils.typeOptions}
              selectedKeys={[value]}
              value={value}
              onBlur={onBlur}
              onChange={onChange}
              errorMessage={errors?.type?.message}
              className="col-span-full w-full"
            />
          )}
        />

        {/* Multi-Select Component */}
        <div className="col-span-full">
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
                  label={t('forms.labels.classes')}
                  placeholder={t('forms.placeholders.selectClasses')}
                  options={utils.classOptions}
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
        </div>

        {/* Branches Multi-Select */}
        <div className="col-span-full">
          <Controller
            control={control}
            name="branches"
            render={({ field: { onChange, value, onBlur } }) => {
              const selectedValues: (string | number)[] = Array.isArray(value)
                ? value.map((v: any) => String(v))
                : [];

              return (
                <MultiSelect
                  onBlur={onBlur}
                  label={`${t('forms.labels.branches')} (${tForms('optional')})`}
                  placeholder={t('forms.placeholders.selectBranches')}
                  options={utils.branchOptions}
                  value={selectedValues}
                  onChange={onChange}
                  error={errors?.branches?.message}
                  searchable
                  clearable
                  withCheckbox
                  withChips
                  multiple
                />
              );
            }}
          />
        </div>

        <Controller
          control={control}
          name="status"
          render={({ field: { onChange, value, onBlur } }) => (
            <SelectDropdown
              returnType="string"
              name="status"
              label={t('forms.labels.status')}
              options={utils.statusOptions}
              selectedKeys={[value]}
              value={value}
              onChange={onChange}
              onBlur={onBlur}
              errorMessage={errors?.status?.message}
              className="col-span-full w-full"
            />
          )}
        />

        <Controller
          control={control}
          name="test_center"
          render={({ field: { onChange, value, onBlur } }) => (
            <SelectDropdown
              returnType="string"
              name="test_center"
              label={`${t('forms.labels.tuv')} (${tForms('optional')})`}
              options={utils.tuvOptions}
              selectedKeys={[value]}
              value={value}
              onChange={onChange}
              onBlur={onBlur}
              errorMessage={errors?.test_center?.message}
              className="col-span-full"
            />
          )}
        />

        <Controller
          control={control}
          name="notes (optional)"
          render={({ field: { onChange, value, onBlur } }) => (
            <QuillEditor
              value={value}
              onChange={onChange}
              onBlur={onBlur}
              label={`${t('forms.sections.additionalInfo')} (${tForms(
                'optional'
              )})`}
              className="col-span-full [&_.ql-editor]:min-h-[100px]"
              labelClassName="font-medium text-gray-700 dark:text-gray-600 mb-1.5"
            />
          )}
        />
      </div>
    </SimpleBar>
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
