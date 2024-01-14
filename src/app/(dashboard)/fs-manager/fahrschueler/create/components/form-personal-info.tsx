import { Controller, useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import FormGroup from '@/app/shared/form-group';
import cn from '@/utils/class-names';
import { DatePicker } from '@/components/ui/datepicker';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import QuillLoader from '@/components/loader/quill-loader';
import { PhoneNumber } from '@/components/ui/phone-input';


const Select = dynamic(() => import('@/components/ui/select'), {
  ssr: false,
  loading: () => <SelectLoader />,
});
const QuillEditor = dynamic(() => import('@/components/ui/quill-editor'), {
  ssr: false,
  loading: () => <QuillLoader className="col-span-full h-[143px]" />,
});

// Category option
export const categoryOption = [
  {
    value: 'Herr',
    name: 'Herr',
  },
  {
    value: 'Frau',
    name: 'Frau',
  },
  {
    value: 'No Entry',
    name: 'No Entry',
  },
];

// Category option
export const titleOption = [
  {
    value: 'Herr',
    name: 'Herr',
  },
  {
    value: 'Frau',
    name: 'Frau',
  },
  {
    value: 'No Entry',
    name: 'No Entry',
  },
];

export default function PersonalInfoSection({ className }: { className?: string }) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext();

  return (
    <FormGroup
      title="Personal Information"
      description="Add necessary personal information here"
      className={cn(className)}
    >
      <Controller
        name="salutation"
        control={control}
        render={({ field: { onChange, value } }) => (
          <Select
            options={categoryOption}
            value={value}
            onChange={onChange}
            label="Salutation"
            error={errors?.salutation?.message as string}
            getOptionValue={(option) => option.name}
          />
        )}
      />
      <Input
        label="Title"
        placeholder="Professional title"
        {...register('title')}
        error={errors.title?.message as string}
      />
      <Input
        autoComplete="off"
        label="First Name"
        placeholder="First Name"
        {...register('firstName')}
        error={errors.firstName?.message as string}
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
          return (
            <DatePicker
              selected={value}
              inputProps={{ label: 'Date of Birth' }}
              placeholderText="Select Date"
              dateFormat="dd/MM/yyyy"
              onChange={onChange}
              onBlur={onBlur}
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
            options={categoryOption}
            value={value}
            onChange={onChange}
            label="Language"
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
            options={categoryOption}
            value={value}
            onChange={onChange}
            label="Citizenship"
            error={errors?.country?.message as string}
            getOptionValue={(option) => option.name}
          />
        )}
      />

      <Controller
        control={control}
        name="personalInfo"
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
