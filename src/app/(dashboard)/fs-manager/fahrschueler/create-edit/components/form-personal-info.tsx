'use client';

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
import { useEffect, useState, useCallback } from 'react';
import { AddressAutofill } from '@mapbox/search-js-react';
import { useCommonTranslation } from '@/hooks/use-translation';
import studentApiHelper from '@/data/api/helper/fahrschule/students-data';
import { debounce } from 'lodash';
import Spinner from '@/components/ui/spinner';

registerLocale('de', de);
registerLocale('en', en);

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
const MultiSelect = dynamic(() => import('@/components/ui/multi-select'), {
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
  const { t } = useCommonTranslation();
  const {
    register,
    control,
    formState: { errors, dirtyFields },
    setValue,
    watch,
    setError,
    clearErrors,
  } = useFormContext();

  const accessToken = process.env.NEXT_PUBLIC_MAP_BOX_ACCESS_TOKEN as string;

  const [selectedStreet, setSelectedStreet] = useState<AddressData>();
  const [emailValidating, setEmailValidating] = useState(false);
  const [emailValidationError, setEmailValidationError] = useState<
    string | null
  >(null);
  const [emailValidationSuccess, setEmailValidationSuccess] = useState(false);
  const [emailValidationSuccessMessage, setEmailValidationSuccessMessage] =
    useState<string | null>(null);

  const emailValue = watch('email');

  // Debounced email validation function
  const validateEmailWithApi = useCallback(
    debounce(async (email: string) => {
      if (!email) {
        setEmailValidationError(null);
        return;
      }

      // Only validate if format is valid (basic check)
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        setEmailValidationError(null);
        return;
      }

      setEmailValidating(true);
      try {
        const response = await studentApiHelper.validateEmail(email);
        const data = response.data;

        if (!data.success || !data.valid || !data.available) {
          setEmailValidationError(data.message);
          setEmailValidationSuccess(false);
          setEmailValidationSuccessMessage(null);
          setError('email', {
            type: 'manual',
            message: data.message,
          });
        } else {
          setEmailValidationError(null);
          setEmailValidationSuccess(true);
          setEmailValidationSuccessMessage(
            data.message || 'Email is available'
          );
          clearErrors('email');
        }
      } catch (error: any) {
        // Check if it's an axios error with response data
        if (error.response && error.response.data) {
          const data = error.response.data;

          // If backend sent validation response in error
          if (data.message) {
            setEmailValidationError(data.message);
            setEmailValidationSuccess(false);
            setEmailValidationSuccessMessage(null);
            setError('email', {
              type: 'manual',
              message: data.message,
            });
          } else {
            // Generic error, don't block submission
            setEmailValidationError(null);
            setEmailValidationSuccess(false);
            setEmailValidationSuccessMessage(null);
          }
        } else {
          // Network error or other issue, don't block submission
          setEmailValidationError(null);
          setEmailValidationSuccess(false);
          setEmailValidationSuccessMessage(null);
        }
      } finally {
        setEmailValidating(false);
      }
    }, 800),
    [setError, clearErrors]
  );

  // Watch email changes and validate only if field is dirty (modified by user)
  useEffect(() => {
    if (emailValue && dirtyFields.email) {
      validateEmailWithApi(emailValue);
    } else if (!emailValue) {
      setEmailValidationError(null);
      setEmailValidationSuccess(false);
      setEmailValidationSuccessMessage(null);
    }
  }, [emailValue, validateEmailWithApi, dirtyFields.email]);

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
        description: country.translations.deu.official,
        avatar: country.flags.png,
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
      title={t('forms.sections.personalInfo')}
      description={t('forms.descriptions.personalInfo')}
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
              label={`${t('forms.labels.salutation')} *`}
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
            label={`${t('forms.labels.title')} (optional)`}
            selectedKeys={[value]}
            errorMessage={errors?.title?.message as string}
          />
        )}
      />

      <Input
        color="primary"
        label={`${t('forms.labels.firstName')} *`}
        placeholder={t('forms.placeholders.enterFirstName')}
        {...register('first_name')}
        error={errors.first_name?.message as string}
        autoComplete="none"
      />

      <Input
        color="primary"
        autoComplete="none"
        label={`${t('forms.labels.lastName')} *`}
        placeholder={t('forms.placeholders.enterLastName')}
        {...register('last_name')}
        error={errors.last_name?.message as string}
      />

      <Input
        color="primary"
        autoComplete="none"
        label={`${t('forms.labels.middleName')} (optional)`}
        placeholder={t('forms.placeholders.enterMiddleName')}
        {...register('middle_name')}
        error={errors.middle_name?.message as string}
        className="col-span-full"
      />

      <div>
        <Input
          autoComplete="none"
          color="primary"
          label={`${t('forms.labels.email')} *`}
          placeholder={t('forms.placeholders.enterEmail')}
          {...register('email')}
          error={
            emailValidationError ||
            (errors.email?.message as string) ||
            undefined
          }
          inputClassName={cn(
            emailValidationSuccess &&
              '!border-green-500 focus:!border-green-500 focus:!ring-green-500/20'
          )}
          suffix={
            emailValidating ? (
              <Spinner size="sm" color="primary" />
            ) : emailValidationSuccess ? (
              <div className="flex items-center">
                <svg
                  className="h-5 w-5 text-green-500"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            ) : null
          }
        />
        {emailValidationSuccess && emailValidationSuccessMessage && (
          <p className="mt-1 text-sm text-green-600">
            {emailValidationSuccessMessage}
          </p>
        )}
      </div>

      <Controller
        name="telephone"
        control={control}
        render={({ field: { value, onChange } }) => (
          <PhoneNumber
            label={`${t('forms.labels.phone')} *`}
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
          color="primary"
          autoComplete="street-address"
          label={`${t('forms.labels.address')} *`}
          placeholder={t('forms.placeholders.searchAddress')}
          {...register('address')}
          error={errors.address?.message as string}
        />
      </AddressAutofill>

      <Input
        color="primary"
        autoComplete="none"
        label={`${t('forms.labels.postalCode')} *`}
        readOnly
        placeholder={t('forms.placeholders.enterPostalCode')}
        {...register('postcode')}
        type="number"
        error={errors.postcode?.message as string}
      />

      <Input
        color="primary"
        autoComplete="none"
        label={`${t('forms.labels.city')} *`}
        readOnly
        placeholder={t('forms.placeholders.enterCity')}
        {...register('city')}
        error={errors.city?.message as string}
      />

      <Input
        color="primary"
        autoComplete="none"
        label={`${t('forms.labels.country')} *`}
        readOnly
        placeholder={t('forms.placeholders.enterCountry')}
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
              inputProps={{ label: `${t('forms.labels.birthDate')} *` }}
              placeholderText={t('forms.placeholders.selectDate')}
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
        color="primary"
        label={`${t('forms.labels.birthPlace')} *`}
        autoComplete="none"
        placeholder={t('forms.placeholders.enterBirthPlace')}
        {...register('place_of_birth')}
        error={errors.place_of_birth?.message as string}
      />

      <Controller
        name="language"
        control={control}
        render={({ field: { onChange, value, onBlur } }) => {
          return (
            <MultiSelect
              options={germanLanguageOption}
              value={value ? [value] : []}
              onChange={(vals) => onChange(vals[0] || '')}
              onBlur={onBlur}
              label="Sprache *"
              searchable
              clearable
              withCheckbox={false}
              error={errors?.language?.message as string}
            />
          );
        }}
      />

      <Controller
        name="citizenship"
        control={control}
        render={({ field: { onChange, value, onBlur } }) => (
          <div className="relative">
            <MultiSelect
              options={countriesOptions}
              value={value ? [value] : []}
              onChange={(selectedValues) => onChange(selectedValues[0] || '')}
              onBlur={onBlur}
              label={`${t('forms.labels.nationality')} *`}
              error={errors?.citizenship?.message as string}
              searchable
              clearable
            />
          </div>
        )}
      />

      <Controller
        control={control}
        name="extra_personal_info"
        render={({ field: { onChange, value, onBlur } }) => (
          <QuillEditor
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            label={`${t('forms.labels.notes')} (optional)`}
            className="col-span-full [&_.ql-editor]:min-h-[100px]"
            labelClassName="font-medium text-gray-700 dark:text-gray-600 mb-1.5"
          />
        )}
      />
    </FormGroup>
  );
}
