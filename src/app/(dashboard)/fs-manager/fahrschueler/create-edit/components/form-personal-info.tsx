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
import { registerLocale } from 'react-datepicker';
import de from 'date-fns/locale/de';
import en from 'date-fns/locale/en-US';


registerLocale('de', de);
registerLocale('en', en);

const QuillEditor = dynamic(() => import('@/components/ui/quill-editor'), {
  ssr: false,
  loading: () => <QuillLoader className="col-span-full h-[143px]" />,
});
const AutoComplete = dynamic(() => import('@/components/ui/autocomplete'), {
  ssr: false,
  loading: () => <SelectLoader />,
});
const SelectDropdown = dynamic(() => import('@/components/ui/select-dropdown'), {
  ssr: false,
  loading: () => <SelectLoader />,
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
          <SelectDropdown
            returnType="string"
            name="salutation"
            options={salutationOption}
            value={value}
            onChange={onChange}
            label="Anrede"
            defaultSelectedKeys={[value]}
            errorMessage={errors?.salutation?.message as string}
            className='col-span-[1/2]'
          />
        )}
      />

      <Controller
        name="title"
        control={control}
        render={({ field: { onChange, value } }) => (
          <SelectDropdown
            returnType="string"
            name="title"
            options={titleOption}
            value={value}
            onChange={onChange}
            label="Titel"
            defaultSelectedKeys={[value]}
            errorMessage={errors?.title?.message as string}
          />
        )}
      />

      <Input
        label="Vorname"
        placeholder="Vorname"
        {...register('first_name')}
        error={errors.firstName?.message as string}
        autoFocus
        autoComplete="off"
      />

      <Input
        autoComplete="off"
        label="Nachname"
        placeholder="Nachname"
        {...register('last_name')}
        error={errors.lastName?.message as string}
      />

      <Input
        autoComplete="off"
        label="Mittlerer Name"
        placeholder="Mittlerer Name"
        {...register('middle_name')}
        error={errors.middleName?.message as string}
        className="col-span-full"
      />

      <Input
        label="E-Mail"
        placeholder="E-Mail"
        {...register('email')}
        error={errors.email?.message as string}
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
              locale={'de'}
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
        render={({ field: { onChange, value } }) => {
          return (
            <AutoComplete
              name="language"
              options={germanLanguageOption}
              value={value}
              onInputChange={onChange}
              label="Sprache"
              selectedKey={value}
              errorMessage={errors?.language?.message as string}
              returnType="string"
            />
          );
        }}
      />

      <Controller
        name="country"
        control={control}
        render={({ field: { onChange, value } }) => (
          <AutoComplete
            name="country"
            options={countriesOptions}
            value={value}
            onInputChange={onChange}
            label="Staatsbürgerschaft"
            selectedKey={value}
            errorMessage={errors?.country?.message as string}
            returnType="string"
          />
        )}
      />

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
