import React from 'react';
import SimpleBar from '@/components/ui/simplebar';
import { Input } from '@/components/ui/input';
import { Controller } from 'react-hook-form';
import useClassStore from 'store/fs-manager/stammdaten/class-store';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import FetchingError from '@/components/errors/content-fetching';
import type { SelectOption } from './container';
import SelectLoader from '@/components/loader/select-loader';
import dynamic from 'next/dynamic';
import { PhoneNumber } from '@/components/ui/phone-input';
import QuillLoader from '@/components/loader/quill-loader';

const SelectDropdown = dynamic(() => import('@/components/ui/select-dropdown'), {
  ssr: false,
  loading: () => <SelectLoader />,
});

const QuillEditor = dynamic(() => import('@/components/ui/quill-editor'), {
  ssr: false,
  loading: () => <QuillLoader className="col-span-full h-[168px]" />,
});

interface BodyProps {
  register: any;
  control: any;
  errors: any;
  utils: {
    branchOption: SelectOption[]
    paymentOption: SelectOption[]
  } | undefined | null;
}

const Body: React.FC<BodyProps> = ({
  register,
  control,
  errors,
  utils
}) => {
  // Instantiate store
  const classStore = useClassStore();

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
          <InputSkeleton numberOfItems={8} />
        </div>
      </SimpleBar>
    )
  }

  return (
    <SimpleBar className="relative h-[550px] w-full pb-8 pt-7">
      <div className="grid grid-cols-1 gap-x-4 gap-y-6 text-gray-700 md:grid-cols-2 ">
        <Controller
          control={control}
          name="branch_id"
          render={({ field: { onChange, value } }) => (
            <SelectDropdown
              returnType="string"
              name="branch_id"
              label="Filiale"
              placeholder="Auswählen"
              options={utils.branchOption}
              defaultSelectedKeys={value}
              value={value}
              onChange={onChange}
              errorMessage={errors?.branch_id?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="payment_method_id"
          render={({ field: { onChange, value } }) => (
            <SelectDropdown
              returnType="string"
              name="payment_method_id"
              label="Zahlungsmethode"
              placeholder="Auswählen"
              options={utils.paymentOption}
              defaultSelectedKeys={value}
              value={value}
              onChange={onChange}
              errorMessage={errors?.payment_method_id?.message}
            />
          )}
        />

        <Input
          maxLength={50}
          autoComplete="off"
          type="text"
          label="Firma/Name"
          labelClassName="text-sm font-medium"
          className="col-span-full"
          placeholder="Vollständiger Name"
          {...register('name')}
          error={errors?.name?.message}
        />

        <Input
          maxLength={50}
          autoComplete="off"
          label="E-Mail Adresse"
          placeholder="Email eingeben"
          {...register('email')}
          error={errors.email?.message as string}
          className="col-span-full"
        />

        <Controller
          name="telephone"
          control={control}
          render={({ field: { value, onChange } }) => (
            <PhoneNumber
              label="Telefonnummer"
              country="de"
              value={value}
              onChange={onChange}
              // @ts-ignore
              error={errors?.telephone?.message as string}
            />
          )}
        />

        <Controller
          name="telephone_office"
          control={control}
          render={({ field: { value, onChange } }) => (
            <PhoneNumber
              label="Tel. Beruflich (optional)"
              country="de"
              value={value}
              onChange={onChange}
              // @ts-ignore
              error={errors?.telephone_office?.message as string}
            />
          )}
        />

        <Input
          maxLength={80}
          autoComplete="off"
          label="Adresse"
          placeholder="Straße und Hausnummer eingeben"
          {...register('address')}
          error={errors.address?.message as string}
        />

        <Input
          maxLength={80}
          autoComplete="off"
          label="Adresszusatz (optional)"
          placeholder="Adresszusatz eingeben"
          {...register('additional_address')}
          error={errors.additional_address?.message as string}
        />

        <Input
          maxLength={10}
          label="Postleitzahl"
          placeholder="Postleitzahl"
          {...register('postcode')}
          type="number"
          error={errors.postcode?.message as string}
        />

        <Input
          maxLength={30}
          autoComplete="off"
          label="Stadt"
          placeholder="Stadt"
          {...register('city')}
          error={errors.city?.message as string}
        />

        <Controller
          control={control}
          name="info"
          render={({ field: { onChange, value } }) => (
            <QuillEditor
              value={value}
              onChange={onChange}
              label="Info"
              className="col-span-full [&>.ql-container_.ql-editor]:min-h-[100px]"
              labelClassName="font-medium text-gray-700 dark:text-gray-700 mb-1.5"
              error={errors?.info?.message as string}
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
const InputSkeleton: React.FC<SelectLoaderProps> = ({ numberOfItems = 1}) => {
  return (
    <>
      {[...Array(numberOfItems)].map((_, index) => (
        <SelectLoader key={index} />
      ))}
    </>
  );
}
