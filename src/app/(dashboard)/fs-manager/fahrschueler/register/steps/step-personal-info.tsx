'use client';

import { useFormContext, Controller } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { DatePicker } from '@/components/ui/datepicker';
import { PhoneNumber } from '@/components/ui/phone-input';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import QuillLoader from '@/components/loader/quill-loader';
import { useState, useCallback, useEffect, useMemo } from 'react';
import { useFormsTranslation } from '@/hooks/use-translation';
import type { FormsTranslationFn } from '@/types/i18n';
import { debounce } from 'lodash';
import Spinner from '@/components/ui/spinner';
import cn from '@/utils/class-names';
import { PiCaretDown, PiCaretUp, PiCheckCircle } from 'react-icons/pi';
import { motion, AnimatePresence } from 'framer-motion';
import studentApiHelper from '@/data/api/helper/fahrschule/students-data';
import type { FullRegistrationSchemaType } from '../types';
import type { CountryInfo } from '@/utils/api/types';

const MultiSelect = dynamic(() => import('@/components/ui/multi-select'), {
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

const QuillEditor = dynamic(() => import('@/components/ui/quill-editor'), {
  ssr: false,
  loading: () => <QuillLoader className="col-span-full h-[143px]" />,
});

// Salutation options - API values in English, display names localized via translation
const getSalutationOptions = (t: FormsTranslationFn) => [
  {
    value: 'Mr',
    name: t('studentRegistration.options.salutation.mr'),
    label: t('studentRegistration.options.salutation.mr'),
  },
  {
    value: 'Mrs',
    name: t('studentRegistration.options.salutation.mrs'),
    label: t('studentRegistration.options.salutation.mrs'),
  },
];

// Title options
const getTitleOptions = (t: FormsTranslationFn) => [
  {
    value: '',
    name: t('studentRegistration.options.title.none'),
    label: t('studentRegistration.options.title.none'),
  },
  { value: 'Dr.', name: 'Dr.', label: 'Dr.' },
  { value: 'Prof.', name: 'Prof.', label: 'Prof.' },
  { value: 'Prof. Dr.', name: 'Prof. Dr.', label: 'Prof. Dr.' },
];

// Language options
const getLanguageOptions = (t: FormsTranslationFn) => [
  {
    value: 'Deutsch',
    name: t('studentRegistration.options.language.german'),
    label: t('studentRegistration.options.language.german'),
  },
  {
    value: 'Englisch',
    name: t('studentRegistration.options.language.english'),
    label: t('studentRegistration.options.language.english'),
  },
  {
    value: 'Türkisch',
    name: t('studentRegistration.options.language.turkish'),
    label: t('studentRegistration.options.language.turkish'),
  },
  {
    value: 'Arabisch',
    name: t('studentRegistration.options.language.arabic'),
    label: t('studentRegistration.options.language.arabic'),
  },
  {
    value: 'Russisch',
    name: t('studentRegistration.options.language.russian'),
    label: t('studentRegistration.options.language.russian'),
  },
];

interface StepPersonalInfoProps {
  className?: string;
  countries?: CountryInfo[];
}

export default function StepPersonalInfo({
  className,
  countries = [],
}: StepPersonalInfoProps) {
  const { t } = useFormsTranslation();
  const [showAdditionalDetails, setShowAdditionalDetails] = useState(false);
  const [emailValidating, setEmailValidating] = useState(false);
  const [emailValidationError, setEmailValidationError] = useState<
    string | null
  >(null);
  const [emailValidationSuccess, setEmailValidationSuccess] = useState(false);

  const {
    register,
    control,
    watch,
    setError,
    clearErrors,
    formState: { errors, dirtyFields },
  } = useFormContext<FullRegistrationSchemaType>();

  const emailValue = watch('personal.email');

  // Countries options for citizenship field
  const countriesOptions = useMemo(() => {
    if (!countries.length) return [];
    const options = countries.map((country) => ({
      value: country.translations?.deu?.common || country.name?.common,
      name: country.translations?.deu?.common || country.name?.common,
      description:
        country.translations?.deu?.official || country.name?.official,
      avatar: country.flags?.png,
    }));
    // Sort countries alphabetically
    return options.sort((a, b) => a.name.localeCompare(b.name));
  }, [countries]);

  // Memoized localized options
  const salutationOptions = useMemo(() => getSalutationOptions(t), [t]);
  const titleOptions = useMemo(() => getTitleOptions(t), [t]);
  const languageOptions = useMemo(() => getLanguageOptions(t), [t]);

  // Debounced email validation
  const validateEmailWithApi = useCallback(
    debounce(async (email: string) => {
      if (!email) {
        setEmailValidationError(null);
        setEmailValidationSuccess(false);
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        setEmailValidationError(null);
        setEmailValidationSuccess(false);
        return;
      }

      setEmailValidating(true);
      try {
        const response = await studentApiHelper.validateEmail(email);
        const data = response.data;

        if (!data.success || !data.valid || !data.available) {
          setEmailValidationError(data.message);
          setEmailValidationSuccess(false);
          setError('personal.email', {
            type: 'manual',
            message: data.message,
          });
        } else {
          setEmailValidationError(null);
          setEmailValidationSuccess(true);
          clearErrors('personal.email');
        }
      } catch (error: any) {
        if (error.response?.data?.message) {
          setEmailValidationError(error.response.data.message);
          setEmailValidationSuccess(false);
          setError('personal.email', {
            type: 'manual',
            message: error.response.data.message,
          });
        } else {
          setEmailValidationError(null);
          setEmailValidationSuccess(false);
        }
      } finally {
        setEmailValidating(false);
      }
    }, 800),
    [setError, clearErrors]
  );

  useEffect(() => {
    if (emailValue && dirtyFields.personal?.email) {
      validateEmailWithApi(emailValue);
    } else if (!emailValue) {
      setEmailValidationError(null);
      setEmailValidationSuccess(false);
    }
  }, [emailValue, validateEmailWithApi, dirtyFields.personal?.email]);

  return (
    <div className={cn('space-y-6', className)}>
      {/* Section Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          {t('studentRegistration.sections.basicInfo')}
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          {t('studentRegistration.steps.personal')}
        </p>
      </div>

      {/* Required Fields Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Salutation - REQUIRED */}
        <Controller
          name="personal.salutation"
          control={control}
          render={({ field: { onChange, value } }) => (
            <SelectDropdown
              returnType="string"
              name="salutation"
              options={salutationOptions}
              value={value}
              onChange={onChange}
              label={`${t('studentRegistration.labels.salutation')} *`}
              errorMessage={errors.personal?.salutation?.message}
            />
          )}
        />

        {/* Title - OPTIONAL */}
        <Controller
          name="personal.title"
          control={control}
          render={({ field: { onChange, value } }) => (
            <SelectDropdown
              returnType="string"
              name="title"
              options={titleOptions}
              value={value}
              onChange={onChange}
              label={`${t('studentRegistration.labels.title')} (${t(
                'optional'
              )})`}
            />
          )}
        />

        {/* First Name - REQUIRED */}
        <Input
          color="primary"
          label={`${t('studentRegistration.labels.firstName')} *`}
          placeholder={t('studentRegistration.placeholders.enterFirstName')}
          {...register('personal.first_name')}
          error={errors.personal?.first_name?.message}
        />

        {/* Last Name - REQUIRED */}
        <Input
          color="primary"
          label={`${t('studentRegistration.labels.lastName')} *`}
          placeholder={t('studentRegistration.placeholders.enterLastName')}
          {...register('personal.last_name')}
          error={errors.personal?.last_name?.message}
        />

        {/* Middle Name - OPTIONAL */}
        <Input
          color="primary"
          label={`${t('studentRegistration.labels.middleName')} (${t(
            'optional'
          )})`}
          placeholder={t('studentRegistration.placeholders.enterMiddleName')}
          {...register('personal.middle_name')}
          error={errors.personal?.middle_name?.message}
        />

        {/* Email - REQUIRED */}
        <div className="relative">
          <Input
            color="primary"
            label={`${t('studentRegistration.labels.email')} *`}
            placeholder={t('studentRegistration.placeholders.enterEmail')}
            type="email"
            {...register('personal.email')}
            error={emailValidationError || errors.personal?.email?.message}
            suffix={
              emailValidating ? (
                <Spinner size="sm" />
              ) : emailValidationSuccess ? (
                <PiCheckCircle className="h-5 w-5 text-green-500" />
              ) : null
            }
          />
        </div>

        {/* Telephone - REQUIRED */}
        <Controller
          name="personal.telephone"
          control={control}
          render={({ field: { onChange, value } }) => (
            <PhoneNumber
              color="primary"
              label={`${t('studentRegistration.labels.phone')} *`}
              country="de"
              value={value}
              onChange={onChange}
              error={errors.personal?.telephone?.message}
            />
          )}
        />

        {/* Birthday - REQUIRED */}
        <Controller
          name="personal.birthday"
          control={control}
          render={({ field: { onChange, value } }) => (
            <DatePicker
              selected={value}
              onChange={onChange}
              inputProps={{
                label: `${t('studentRegistration.labels.dateOfBirth')} *`,
                error: errors.personal?.birthday?.message,
              }}
              placeholderText={t('studentRegistration.placeholders.selectDate')}
              maxDate={
                new Date(new Date().setFullYear(new Date().getFullYear() - 15))
              }
              openToDate={new Date(2000, new Date().getMonth(), 1)}
              showYearDropdown
              scrollableYearDropdown
              showMonthDropdown
              scrollableMonthYearDropdown
              yearDropdownItemNumber={40}
            />
          )}
        />

        {/* Place of Birth - REQUIRED */}
        <Input
          color="primary"
          label={`${t('studentRegistration.labels.placeOfBirth')} *`}
          placeholder={t('studentRegistration.placeholders.enterPlaceOfBirth')}
          {...register('personal.place_of_birth')}
          error={errors.personal?.place_of_birth?.message}
        />

        {/* Language - REQUIRED */}
        <Controller
          name="personal.language"
          control={control}
          render={({ field: { onChange, value } }) => (
            <SelectDropdown
              returnType="string"
              name="language"
              options={languageOptions}
              value={value}
              onChange={onChange}
              label={`${t('studentRegistration.labels.language')} *`}
              errorMessage={errors.personal?.language?.message}
            />
          )}
        />

        {/* Citizenship - REQUIRED */}
        <Controller
          name="personal.citizenship"
          control={control}
          render={({ field: { onChange, value, onBlur } }) => (
            <MultiSelect
              options={countriesOptions}
              value={value ? [value] : []}
              onChange={(selectedValues) => onChange(selectedValues[0] || '')}
              onBlur={onBlur}
              label={`${t('studentRegistration.labels.citizenship')} *`}
              error={errors.personal?.citizenship?.message}
              searchable
              clearable
              placeholder={t(
                'studentRegistration.placeholders.enterCitizenship'
              )}
            />
          )}
        />
      </div>

      {/* Expandable Additional Details Section */}
      <div className="mt-8 rounded-lg border border-gray-200">
        <button
          type="button"
          onClick={() => setShowAdditionalDetails(!showAdditionalDetails)}
          className="flex w-full items-center justify-between p-4 text-left"
        >
          <div>
            <h4 className="font-medium text-gray-900">
              {t('studentRegistration.sections.additionalDetails')}
            </h4>
            <p className="text-sm text-gray-500">{t('optional')}</p>
          </div>
          {showAdditionalDetails ? (
            <PiCaretUp className="h-5 w-5 text-gray-500" />
          ) : (
            <PiCaretDown className="h-5 w-5 text-gray-500" />
          )}
        </button>

        <AnimatePresence>
          {showAdditionalDetails && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 gap-4 border-t border-gray-200 p-4 sm:grid-cols-2 lg:grid-cols-3">
                {/* Extra Personal Info - OPTIONAL */}
                <div className="sm:col-span-2 lg:col-span-3">
                  <Controller
                    name="personal.extra_personal_info"
                    control={control}
                    render={({ field: { onChange, value } }) => (
                      <QuillEditor
                        value={value || ''}
                        onChange={onChange}
                        label={`${t('studentRegistration.labels.notes')} (${t(
                          'optional'
                        )})`}
                        className="col-span-full [&_.ql-editor]:min-h-[100px]"
                      />
                    )}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
