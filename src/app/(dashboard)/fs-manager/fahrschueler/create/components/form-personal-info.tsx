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
}: {
  className?: string;
  countries?: CountryInfo[];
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
      title="Persönliche Informationen"
      description="Füg hier die erforderlichen persönlichen Informationen hinzu"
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
            label="Anrede"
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
            label="Titel"
            clearable
            onClear={() => onChange(null)}
            error={errors?.title?.message as string}
            getOptionValue={(option) => option.name}
          />
        )}
      />

      <Input
        label="Vorname"
        placeholder="First Name"
        {...register('first_name')}
        error={errors.firstName?.message as string}
        autoFocus
        autoComplete="off"
      />

      <Input
        autoComplete="off"
        label="Nachname"
        placeholder="Last Name"
        {...register('last_name')}
        error={errors.lastName?.message as string}
      />

      <Input
        autoComplete="off"
        label="Mittlerer Name"
        placeholder="Middle Name"
        {...register('middle_name')}
        error={errors.middleName?.message as string}
        className="col-span-full"
      />

      <Input
        label="E-Mail"
        placeholder="Email"
        {...register('email')}
        error={errors.email?.message as string}
      />

      <Controller
        name={`telephone`}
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

      <Input
        autoComplete="off"
        label="Straße"
        placeholder="Straße"
        {...register('address')}
        error={errors.street?.message as string}
      />

      <Input
        label="Postleitzahl"
        placeholder="Postleitzahl"
        {...register('postcode')}
        type="number"
        error={errors.postcode?.message as string}
      />

      <Input
        autoComplete="off"
        label="Stadt"
        placeholder="Stadt"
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
              inputProps={{ label: 'Geburtsdatum' }}
              placeholderText="Datum auswählen"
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
        label="Geburtsort"
        autoComplete="off"
        placeholder="Geburtsort eingegeben"
        {...register('place_of_birth')}
        error={errors.place_of_birth?.message as string}
      />

      <Controller
        name="language"
        control={control}
        render={({ field: { onChange, value } }) => (
          <Select
            options={germanLanguageOption}
            value={value}
            onChange={onChange}
            label="Sprache"
            clearable={true}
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
            label="Staatsbürgerschaft"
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
        name="extra_personal_info"
        render={({ field: { onChange, value } }) => (
          <QuillEditor
            value={value}
            onChange={onChange}
            label="Zusätzliche Informationen (Optional)"
            className="col-span-full [&_.ql-editor]:min-h-[100px]"
            labelClassName="font-medium text-gray-700 dark:text-gray-600 mb-1.5"
          />
        )}
      />
    </FormGroup>
  );
}
