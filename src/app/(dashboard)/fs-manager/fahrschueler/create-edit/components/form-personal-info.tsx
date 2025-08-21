import { Controller, useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import FormGroup from '@/app/shared/form-group';
import cn from '@/utils/class-names';
import { DatePicker } from '@/components/ui/datepicker';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import QuillLoader from '@/components/loader/quill-loader';
import { PhoneNumber } from '@/components/ui/phone-input';
import { AddressData, CountryInfo } from '@/utils/api/types';
import {
  germanLanguageOption,
  salutationOption,
  titleOption,
} from './form-select-data';
import { registerLocale } from 'react-datepicker';
import de from 'date-fns/locale/de';
import en from 'date-fns/locale/en-US';
import { useEffect, useState } from 'react';
import { AddressAutofill } from '@mapbox/search-js-react';
import { useCommonTranslation } from '@/hooks/use-translation';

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
const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

export default function PersonalInfoSection({
  className,
  countries = [],
}: {
  className?: string;
  countries?: CountryInfo[];
}) {
  const { t } = useCommonTranslation();
  const {
    register,
    control,
    formState: { errors },
    setValue,
  } = useFormContext();

  const accessToken = process.env.NEXT_PUBLIC_MAP_BOX_ACCESS_TOKEN as string;

  const [selectedStreet, setSelectedStreet] = useState<AddressData>();

  useEffect(() => {
    if (selectedStreet) {
      setValue('postcode', selectedStreet.postcode);
      setValue('city', selectedStreet.place);
      setValue('country', selectedStreet.country);
    }
  }, [selectedStreet]);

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
        render={({ field: { onChange, value } }) => {
          return (
            <SelectDropdown
              returnType="string"
              name="salutation"
              options={salutationOption}
              value={value}
              onChange={onChange}
              label="Anrede *"
              selectedKeys={value}
              errorMessage={errors?.salutation?.message as string}
              className="col-span-[1/2]"
            />
          );
        }}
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
            selectedKeys={[value]}
            errorMessage={errors?.title?.message as string}
          />
        )}
      />

      <Input
        label="Vorname *"
        placeholder={t('helpTexts.enterValue')}
        {...register('first_name')}
        error={errors.first_name?.message as string}
        autoComplete="none"
      />

      <Input
        autoComplete="none"
        label="Nachname *"
        placeholder={t('helpTexts.enterValue')}
        {...register('last_name')}
        error={errors.last_name?.message as string}
      />

      <Input
        autoComplete="none"
        label="Mittlerer Name"
        placeholder="Mittlerer Name"
        {...register('middle_name')}
        error={errors.middle_name?.message as string}
        className="col-span-full"
      />

      <Input
        autoComplete="none"
        label="E-Mail *"
        placeholder={t('helpTexts.enterValue')}
        {...register('email')}
        error={errors.email?.message as string}
      />

      <Controller
        name="telephone"
        control={control}
        render={({ field: { value, onChange } }) => (
          <PhoneNumber
            label="Telefonnummer *"
            country="de"
            value={value}
            onChange={onChange}
            // @ts-ignore
            error={errors?.telephone?.message as string}
          />
        )}
      />

      {/* @ts-ignore */}
      <AddressAutofill
        options={{
          language: 'de',
          country: 'DE',
        }}
        onRetrieve={(d) => {
          setSelectedStreet(d.features[0].properties as AddressData);
        }}
        accessToken={accessToken}
      >
        <Input
          autoComplete="street-address"
          label="Straße *"
          placeholder={t('helpTexts.searchPlaceholder')}
          {...register('address')}
          error={errors.address?.message as string}
        />
      </AddressAutofill>

      <Input
        autoComplete="none"
        label="Postleitzahl *"
        readOnly
        placeholder="Postleitzahl"
        {...register('postcode')}
        type="number"
        error={errors.postcode?.message as string}
      />

      <Input
        autoComplete="none"
        label="Stadt *"
        readOnly
        placeholder="Stadt"
        {...register('city')}
        error={errors.city?.message as string}
      />

      <Input
        autoComplete="none"
        label="Land *"
        readOnly
        placeholder="Land"
        {...register('country')}
        error={errors.country?.message as string}
      />

      <Controller
        name="birthday"
        control={control}
        render={({ field: { value, onChange, onBlur } }) => {
          return (
            <DatePicker
              locale={'de'}
              selected={value}
              inputProps={{ label: 'Geburtsdatum *' }}
              placeholderText="Datum auswählen"
              dateFormat="dd.MM.yyyy"
              onChange={onChange}
              onBlur={onBlur}
              showYearDropdown
              scrollableYearDropdown
              showMonthDropdown
              scrollableMonthYearDropdown
              yearDropdownItemNumber={40}
              error={errors.birthday?.message as string}
              // Max date is 16 years ago
              maxDate={
                new Date(new Date().setFullYear(new Date().getFullYear() - 15))
              }
            />
          );
        }}
      />

      <Input
        label="Geburtsort *"
        autoComplete="none"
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
              label="Sprache *"
              defaultInputValue={value}
              errorMessage={errors?.language?.message as string}
              returnType="string"
            />
          );
        }}
      />

      <Controller
        name="citizenship"
        control={control}
        render={({ field: { onChange, value } }) => (
          <AutoComplete
            name="citizenship"
            options={countriesOptions}
            value={value}
            onInputChange={onChange}
            label="Staatsbürgerschaft *"
            defaultInputValue={value}
            errorMessage={errors?.citizenship?.message as string}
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
