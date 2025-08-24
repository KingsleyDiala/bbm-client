'use client';

import React from 'react';
import SimpleBar from '@/components/ui/simplebar';
import { Input } from '@/components/ui/input';
import { Controller, UseFormTrigger } from 'react-hook-form';
import useClassStore from 'store/fs-manager/stammdaten/class-store';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import FetchingError from '@/components/errors/content-fetching';
import type { SelectOption } from './container';
import SelectLoader from '@/components/loader/select-loader';
import { useCommonTranslation } from '@/hooks/use-translation';
import dynamic from 'next/dynamic';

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
    status: string;
    classes: string[];
    driving_instructors?: string[] | undefined;
  }>;
  errors: any;
  utils:
    | {
        classOptions: SelectOption[];
        instructorOptions: SelectOption[];
        statusOptions: SelectOption[];
        transmissionOptions: SelectOption[];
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
}) => {
  const { t } = useCommonTranslation();
  // Instantiate store
  const classStore = useClassStore();

  const isDataLoading = classStore.isClassLoading;
  const isLoadingError = classStore.classError;

  // Render loading spinner if data is still loading
  if (isDataLoading) {
    return (
      <div className="relative flex h-[500px] w-full items-center justify-center pb-8 pt-7">
        <LoadingSpinner label={t('loadingStates.loading')} />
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
    <SimpleBar className="relative h-[500px] w-full pb-8 pt-7">
      <div className="grid grid-cols-1 gap-x-4 gap-y-6 text-gray-700 md:grid-cols-2 ">
        <Controller
          control={control}
          name="name"
          render={({ field: { onChange, value } }) => (
            <Input
              maxLength={100}
              autoComplete="off"
              type="text"
              label={t('forms.labels.vehicleName')}
              labelClassName="text-sm font-medium"
              placeholder={t('forms.placeholders.enterVehicleName')}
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
          type="text"
          label={t('forms.labels.licensePlate')}
          labelClassName="text-sm font-medium"
          placeholder={t('forms.placeholders.enterLicensePlate')}
          className="col-span-full"
          {...register('license_plate')}
          onBlur={() => trigger('license_plate')}
          error={errors?.license_plate?.message}
        />

        <Input
          maxLength={20}
          label={t('forms.labels.chassisNumber')}
          placeholder={t('forms.placeholders.enterChassisNumber')}
          {...register('chassis_no')}
          onBlur={() => trigger('chassis_no')}
          type="number"
          autoComplete="off"
          error={errors.chassis_no?.message as string}
        />

        <Controller
          control={control}
          name="status"
          render={({ field: { onChange, value } }) => (
            <SelectDropdown
              returnType="string"
              name="status"
              label={t('forms.labels.status')}
              options={utils.statusOptions}
              selectedKeys={[value]}
              value={value}
              onChange={onChange}
              errorMessage={errors?.status?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="transmission"
          render={({ field: { onChange, value } }) => (
            <SelectDropdown
              returnType="string"
              name="transmission"
              label="Getriebe"
              options={utils.transmissionOptions}
              selectedKeys={[value]}
              value={value}
              onChange={onChange}
              errorMessage={errors?.transmission?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="classes"
          render={({ field: { onChange, value } }) => {
            return (
              <SelectDropdown
                name="classes"
                label="Klassen"
                returnType="array"
                options={utils.classOptions}
                selectedKeys={value}
                value={value}
                withChips
                withCheckBox
                withSection
                onChange={onChange}
                errorMessage={errors?.classes?.message}
                selectionMode="multiple"
              />
            );
          }}
        />

        <Controller
          control={control}
          name="driving_instructors"
          render={({ field: { onChange, value } }) => (
            <SelectDropdown
              name="driving_instructors"
              label="Fahrlehrer"
              returnType="array"
              options={utils.instructorOptions}
              selectedKeys={value}
              value={value}
              withChips
              withCheckBox
              onChange={onChange}
              errorMessage={errors?.driving_instructors?.message}
              selectionMode="multiple"
              className="col-span-full"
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
