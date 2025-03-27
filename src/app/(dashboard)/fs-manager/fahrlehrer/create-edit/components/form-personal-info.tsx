import { Controller, useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import FormGroup from '@/app/shared/form-group';
import cn from '@/utils/class-names';
import { DatePicker } from '@/components/ui/datepicker';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import { PhoneNumber } from '@/components/ui/phone-input';
import { CountryInfo } from '@/utils/api/types';
import { salutationOption } from './form-select-data';
import { registerLocale } from 'react-datepicker';
import de from 'date-fns/locale/de';
import en from 'date-fns/locale/en-US';

registerLocale('de', de);
registerLocale('en', en);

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
  const {
    register,
    control,
    trigger,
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
      description="Füg hier die erforderlichen persönlichen Informationen die sich auf den Fahrlehrer bezieht hinzu"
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
            label="Anrede *"
            selectedKeys={[value]}
            errorMessage={errors?.salutation?.message as string}
            className="col-span-[1/2]"
          />
        )}
      />

      <Input
        label="Vorname *"
        placeholder="Vorname"
        {...register('first_name')}
        error={errors.first_name?.message as string}
        autoFocus
        autoComplete="none"
      />

      <Input
        autoComplete="none"
        label="Nachname *"
        placeholder="Nachname"
        {...register('last_name')}
        error={errors.last_name?.message as string}
      />

      <Input
        autoComplete="none"
        label="Mittlerer Name"
        placeholder="Mittlerer Name"
        {...register('middle_name')}
        error={errors.middle_name?.message as string}
        className="col-span-[1/2]"
      />

      <Input
        autoComplete="none"
        label="E-Mail"
        placeholder="E-Mail *"
        {...register('email')}
        error={errors.email?.message as string}
        onBlur={() => trigger('email', { shouldFocus: true })}
      />

      <Controller
        name="telephone"
        control={control}
        render={({ field: { value, onChange, onBlur } }) => (
          <PhoneNumber
            label="Telefonnummer *"
            country="de"
            onBlur={onBlur}
            value={value}
            onChange={onChange}
            // @ts-ignore
            error={errors?.telephone?.message as string}
          />
        )}
      />

      <Input
        autoComplete="none"
        label="Straße"
        placeholder="Straße *"
        {...register('address')}
        error={errors.address?.message as string}
        className="col-span-full"
      />

      <Input
        autoComplete="none"
        label="Postleitzahl"
        placeholder="Postleitzahl *"
        {...register('postcode')}
        type="number"
        onBlur={() => trigger('postcode', { shouldFocus: true })}
        error={errors.postcode?.message as string}
      />

      <Input
        autoComplete="none"
        label="Stadt"
        placeholder="Stadt *"
        {...register('city')}
        error={errors.city?.message as string}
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
            label="Land *"
            defaultInputValue={value}
            errorMessage={errors?.country?.message as string}
            returnType="string"
          />
        )}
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
                new Date(new Date().setFullYear(new Date().getFullYear() - 18))
              }
            />
          );
        }}
      />
    </FormGroup>
  );
}
