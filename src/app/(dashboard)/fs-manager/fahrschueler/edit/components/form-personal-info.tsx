import { Controller, useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import FormGroup from '@/app/shared/form-group';
import cn from '@/utils/class-names';
import { DatePicker } from '@/components/ui/datepicker';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import QuillLoader from '@/components/loader/quill-loader';
import { PhoneNumber } from '@/components/ui/phone-input';
import { CountryInfo } from '@/utils/api/types';
import {
  germanLanguageOption,
  salutationOption,
  titleOption,
} from './form-select-data';
import type { StudentType } from 'store/fs-manager/types';

const Select = dynamic(() => import('@/components/ui/select'), {
  ssr: false,
  loading: () => <SelectLoader />,
});
const QuillEditor = dynamic(() => import('@/components/ui/quill-editor'), {
  ssr: false,
  loading: () => <QuillLoader className="col-span-full h-[143px]" />,
});

export default function PersonalInfoSection({
  className,
  countries = [],
  student,
}: {
  className?: string;
  countries?: CountryInfo[];
  student: StudentType | undefined;
}) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext();

  const countriesOptions: any = countries.length
    ? countries.map((country) => ({
        value: country.translations.deu.common,
        name: country.translations.deu.common,
        flag: country.flags.png,
      }))
    : [];

  // Sort countries alphabetically
  countriesOptions.sort((a: any, b: any) => {
    if (a.name < b.name) {
      return -1;
    }
    return 1;
  });

  return (
    <FormGroup
      title="Personal Information"
      description="Adjust personal information here"
      className={cn(className)}
    >
      <Controller
        name="salutation"
        control={control}
        render={({ field: { onChange, value } }) => (
          <Select
            options={salutationOption}
            value={value}
            onChange={onChange}
            label="Salutation"
            clearable
            onClear={() => onChange(null)}
            error={errors?.salutation?.message as string}
            getOptionValue={(option) => option.name}
          />
        )}
      />

      <Controller
        name="title"
        control={control}
        render={({ field: { onChange, value } }) => (
          <Select
            options={titleOption}
            value={value}
            onChange={onChange}
            label="Title"
            clearable
            onClear={() => onChange(null)}
            error={errors?.title?.message as string}
            getOptionValue={(option) => option.name}
          />
        )}
      />

      <Input
        label="First Name"
        placeholder="First Name"
        {...register('firstName')}
        error={errors.firstName?.message as string}
        autoFocus
        autoComplete="off"
      />

      <Input
        autoComplete="off"
        label="Last Name"
        placeholder="Last Name"
        {...register('lastName')}
        error={errors.lastName?.message as string}
      />

      <Input
        autoComplete="off"
        label="Middle Name"
        placeholder="Middle Name"
        {...register('middleName')}
        error={errors.middleName?.message as string}
        className="col-span-full"
      />

      <Input
        label="Email"
        placeholder="Email"
        {...register('email')}
        error={errors.email?.message as string}
      />

      <Controller
        name={`phone`}
        control={control}
        render={({ field: { value, onChange } }) => (
          <PhoneNumber
            label="Phone Number"
            country="de"
            value={value}
            onChange={onChange}
            // @ts-ignore
            error={errors?.phone?.message as string}
          />
        )}
      />

      <Input
        autoComplete="off"
        label="Street"
        placeholder="Street"
        {...register('street')}
        error={errors.street?.message as string}
      />

      <Input
        label="postcode"
        placeholder="Postcode"
        {...register('postcode')}
        type="number"
        error={errors.postcode?.message as string}
      />

      <Input
        autoComplete="off"
        label="City"
        placeholder="City"
        {...register('city')}
        error={errors.city?.message as string}
        className="col-span-full"
      />

      <Controller
        name="birthday"
        control={control}
        render={({ field: { value, onChange, onBlur } }) => {
          const date = value && new Date(value).toISOString();
          return (
            <DatePicker
              selected={value}
              inputProps={{ label: 'Date of Birth' }}
              placeholderText="Select Date"
              dateFormat="dd/MM/yyyy"
              onChange={onChange}
              onBlur={onBlur}
              showYearDropdown
              scrollableYearDropdown
              showMonthDropdown
              scrollableMonthYearDropdown
              yearDropdownItemNumber={40}
              // Max date is 16 years ago
              maxDate={
                new Date(new Date().setFullYear(new Date().getFullYear() - 15))
              }
              // @ts-ignore
              error={errors?.birthday?.message as string}
            />
          );
        }}
      />

      <Input
        label="Place of Birth"
        autoComplete="off"
        placeholder="Place of Birth"
        {...register('placeOfBirth')}
        error={errors.placeOfBirth?.message as string}
      />

      <Controller
        name="language"
        control={control}
        render={({ field: { onChange, value } }) => (
          <Select
            options={germanLanguageOption}
            value={value}
            onChange={onChange}
            label="Language"
            clearable
            onClear={() => onChange(null)}
            error={errors?.language?.message as string}
            getOptionValue={(option) => option.name}
          />
        )}
      />

      <Controller
        name="country"
        control={control}
        render={({ field: { onChange, value } }) => (
          <Select
            options={countriesOptions}
            value={value}
            onChange={onChange}
            label="Citizenship"
            clearable={true}
            onClear={() => onChange(null)}
            error={errors?.country?.message as string}
            getOptionValue={(option) => option.name}
          />
        )}
      />

      {/* <Controller
        name="country"
        control={control}
        render={({ field: { onChange, value } }) => (
          <AutocompleteInput
            {...register('country')}
            countries={countriesOptions}
            errorMessage={errors?.country?.message as string}
            name={'country'} />
        )}
      /> */}

      <Controller
        control={control}
        name="extraPersonalInfo"
        render={({ field: { onChange, value } }) => (
          <QuillEditor
            value={value}
            onChange={onChange}
            label="Additional Information (Optional)"
            className="col-span-full [&_.ql-editor]:min-h-[100px]"
            labelClassName="font-medium text-gray-700 dark:text-gray-600 mb-1.5"
          />
        )}
      />
    </FormGroup>
  );
}
