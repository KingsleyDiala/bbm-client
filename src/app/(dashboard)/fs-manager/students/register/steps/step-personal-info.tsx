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
import {
  PiCaretDown,
  PiCaretUp,
  PiCheckCircle,
  PiUsersFour,
  PiWarning,
} from 'react-icons/pi';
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

// Guardian relationship options
const getGuardianRelationshipOptions = (t: FormsTranslationFn) => [
  {
    value: 'Mutter',
    name: t('studentRegistration.options.guardianRelationship.mother'),
    label: t('studentRegistration.options.guardianRelationship.mother'),
  },
  {
    value: 'Vater',
    name: t('studentRegistration.options.guardianRelationship.father'),
    label: t('studentRegistration.options.guardianRelationship.father'),
  },
  {
    value: 'Vormund',
    name: t('studentRegistration.options.guardianRelationship.guardian'),
    label: t('studentRegistration.options.guardianRelationship.guardian'),
  },
  {
    value: 'Großeltern',
    name: t('studentRegistration.options.guardianRelationship.grandparent'),
    label: t('studentRegistration.options.guardianRelationship.grandparent'),
  },
  {
    value: 'Sonstige',
    name: t('studentRegistration.options.guardianRelationship.other'),
    label: t('studentRegistration.options.guardianRelationship.other'),
  },
];

/**
 * Calculate exact age from birthdate
 * Returns true if student is a minor (under 18)
 */
function calculateIsMinor(birthday: Date | null | undefined): boolean {
  if (!birthday) return false;

  const today = new Date();
  const birthDate = new Date(birthday);

  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  const dayDiff = today.getDate() - birthDate.getDate();

  // If birthday hasn't occurred yet this year, subtract 1
  if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
    age -= 1;
  }

  return age < 18;
}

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
  const [showSecondGuardian, setShowSecondGuardian] = useState(false);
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
  const birthdayValue = watch('personal.birthday');

  // Calculate if student is a minor based on birthday
  const isMinor = useMemo(
    () => calculateIsMinor(birthdayValue),
    [birthdayValue]
  );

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
  const guardianRelationshipOptions = useMemo(
    () => getGuardianRelationshipOptions(t),
    [t]
  );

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
    <div className={cn('flex flex-1 flex-col space-y-6', className)}>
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

      {/* Guardian Information Section - Only shown for minors (under 18) */}
      <AnimatePresence>
        {isMinor && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="mt-6 overflow-hidden rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30"
          >
            {/* Section Header with Warning */}
            <div className="border-b border-amber-200 p-4 dark:border-amber-800">
              <div className="flex items-start gap-3">
                <PiWarning className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600" />
                <div>
                  <h4 className="font-medium text-gray-900">
                    {t('studentRegistration.sections.guardianInfo')}
                  </h4>
                  <p className="mt-1 text-sm text-amber-700">
                    {t('studentRegistration.sections.guardianInfoDescription')}
                  </p>
                </div>
              </div>
            </div>

            {/* Primary Guardian Fields */}
            <div className="p-4">
              <div className="mb-4 flex items-center gap-2">
                <PiUsersFour className="h-5 w-5 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">
                  {t('studentRegistration.labels.primaryGuardian')}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {/* Guardian Name */}
                <Input
                  color="primary"
                  label={`${t('studentRegistration.labels.guardianName')} *`}
                  placeholder={t(
                    'studentRegistration.placeholders.enterGuardianName'
                  )}
                  {...register('personal.guardian_name')}
                  error={errors.personal?.guardian_name?.message}
                />

                {/* Guardian Relationship */}
                <Controller
                  name="personal.guardian_relationship"
                  control={control}
                  render={({ field: { onChange, value } }) => (
                    <SelectDropdown
                      returnType="string"
                      name="guardian_relationship"
                      options={guardianRelationshipOptions}
                      value={value}
                      onChange={onChange}
                      label={`${t(
                        'studentRegistration.labels.guardianRelationship'
                      )} *`}
                      errorMessage={
                        errors.personal?.guardian_relationship?.message
                      }
                    />
                  )}
                />

                {/* Guardian Phone */}
                <Controller
                  name="personal.guardian_phone"
                  control={control}
                  render={({ field: { onChange, value } }) => (
                    <PhoneNumber
                      color="primary"
                      label={`${t(
                        'studentRegistration.labels.guardianPhone'
                      )} *`}
                      country="de"
                      value={value || ''}
                      onChange={onChange}
                      error={errors.personal?.guardian_phone?.message}
                    />
                  )}
                />

                {/* Guardian Email */}
                <Input
                  color="primary"
                  label={`${t('studentRegistration.labels.guardianEmail')} (${t(
                    'optional'
                  )})`}
                  placeholder={t(
                    'studentRegistration.placeholders.enterGuardianEmail'
                  )}
                  type="email"
                  {...register('personal.guardian_email')}
                  error={errors.personal?.guardian_email?.message}
                />
              </div>

              {/* Add Second Guardian Toggle */}
              <div className="mt-6 border-t border-amber-200 pt-4 dark:border-amber-800">
                <button
                  type="button"
                  onClick={() => setShowSecondGuardian(!showSecondGuardian)}
                  className="flex items-center gap-2 text-sm text-primary hover:text-primary/80"
                >
                  {showSecondGuardian ? (
                    <PiCaretUp className="h-4 w-4" />
                  ) : (
                    <PiCaretDown className="h-4 w-4" />
                  )}
                  {showSecondGuardian
                    ? t('studentRegistration.buttons.hideSecondGuardian')
                    : t('studentRegistration.buttons.addSecondGuardian')}
                </button>
              </div>

              {/* Second Guardian Fields */}
              <AnimatePresence>
                {showSecondGuardian && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 rounded-lg border border-gray-200 bg-gray-0 p-4">
                      <div className="mb-4 flex items-center gap-2">
                        <PiUsersFour className="h-5 w-5 text-gray-600" />
                        <span className="text-sm font-medium text-gray-700">
                          {t('studentRegistration.labels.secondGuardian')}
                        </span>
                        <span className="text-xs text-gray-500">
                          ({t('optional')})
                        </span>
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {/* Second Guardian Name */}
                        <Input
                          color="primary"
                          label={t('studentRegistration.labels.guardianName')}
                          placeholder={t(
                            'studentRegistration.placeholders.enterGuardianName'
                          )}
                          {...register('personal.second_guardian_name')}
                          error={errors.personal?.second_guardian_name?.message}
                        />

                        {/* Second Guardian Relationship */}
                        <Controller
                          name="personal.second_guardian_relationship"
                          control={control}
                          render={({ field: { onChange, value } }) => (
                            <SelectDropdown
                              returnType="string"
                              name="second_guardian_relationship"
                              options={guardianRelationshipOptions}
                              value={value}
                              onChange={onChange}
                              label={t(
                                'studentRegistration.labels.guardianRelationship'
                              )}
                              errorMessage={
                                errors.personal?.second_guardian_relationship
                                  ?.message
                              }
                            />
                          )}
                        />

                        {/* Second Guardian Phone */}
                        <Controller
                          name="personal.second_guardian_phone"
                          control={control}
                          render={({ field: { onChange, value } }) => (
                            <PhoneNumber
                              color="primary"
                              label={t(
                                'studentRegistration.labels.guardianPhone'
                              )}
                              country="de"
                              value={value || ''}
                              onChange={onChange}
                              error={
                                errors.personal?.second_guardian_phone?.message
                              }
                            />
                          )}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
