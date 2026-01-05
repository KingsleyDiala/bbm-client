'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import {
  createCompanySettingsSchema,
  companySettingsDefaultValues,
  type CompanySettingsFormData,
} from './company-settings-schema';
import toast from 'react-hot-toast';
import { useDropzone } from '@uploadthing/react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Title, Text } from '@/components/ui/text';
import { Loader } from '@/components/ui/loader';
import { motion, AnimatePresence } from 'framer-motion';
import cn from '@/utils/class-names';
import {
  companySettingsData,
  TCompanySettingsUpdate,
} from '@/data/api/helper/fahrschule/company-settings';
import {
  PiBuildingsBold,
  PiMapPinBold,
  PiScalesBold,
  PiShareNetworkBold,
  PiPaletteBold,
  PiBankBold,
  PiUploadSimpleBold,
  PiTrashBold,
  PiCurrencyEurBold,
  PiClockBold,
} from 'react-icons/pi';
import MoneyInput from '@/components/ui/money-input';
import HorizontalFormBlockWrapper from './horiozontal-block';
import Image from 'next/image';
import { useConfirmationModal } from '@/hooks/use-confirmation-modal';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useTranslations } from 'next-intl';
import { QUERY_KEYS } from '@/config/query-config';
import { generateTimes } from '@/utils/times';
import { getSelectOptions } from '@/utils/format-select-options';
import SwitchComponent from '@/components/ui/switch-component';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';

const SelectDropdown = dynamic(
  () => import('@/components/ui/select-dropdown'),
  {
    ssr: false,
    loading: () => <SelectLoader />,
  }
);

// Animation variants
const tabContentVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
};

export default function CompanySettingsView() {
  const t = useTranslations('companySettings');
  const tCommon = useTranslations('common');
  const tForms = useTranslations('forms');
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState('basic');
  const confirmationModal = useConfirmationModal();
  const { closeModal } = useStackedModal();

  // Validation schema with translated messages
  const companySettingsSchema = useMemo(
    () => createCompanySettingsSchema(t),
    [t]
  );

  const tabs = useMemo(
    () => [
      { id: 'basic', name: t('tabs.basic'), icon: PiBuildingsBold },
      { id: 'openingHours', name: t('tabs.openingHours'), icon: PiClockBold },
      { id: 'address', name: t('tabs.address'), icon: PiMapPinBold },
      { id: 'legal', name: t('tabs.legal'), icon: PiScalesBold },
      { id: 'social', name: t('tabs.social'), icon: PiShareNetworkBold },
      { id: 'branding', name: t('tabs.branding'), icon: PiPaletteBold },
      { id: 'banking', name: t('tabs.banking'), icon: PiBankBold },
      { id: 'financial', name: t('tabs.financial'), icon: PiCurrencyEurBold },
    ],
    [t]
  );

  // Time options for opening hours (30-minute intervals)
  const timeOptions = useMemo(
    () => getSelectOptions(generateTimes(30, '00:00', '24:00'), 'value', 'value'),
    []
  );

  // Days of the week for opening hours
  const daysOfWeek = useMemo(
    () => [
      { key: 'monday', label: t('openingHours.days.monday') },
      { key: 'tuesday', label: t('openingHours.days.tuesday') },
      { key: 'wednesday', label: t('openingHours.days.wednesday') },
      { key: 'thursday', label: t('openingHours.days.thursday') },
      { key: 'friday', label: t('openingHours.days.friday') },
      { key: 'saturday', label: t('openingHours.days.saturday') },
      { key: 'sunday', label: t('openingHours.days.sunday') },
    ],
    [t]
  );

  // Fetch settings
  const {
    data: settings,
    isLoading,
    error,
  } = useQuery(QUERY_KEYS.COMPANY_SETTINGS, async () => {
    const response = await companySettingsData.get();
    return response.data;
  });

  // Update mutation
  const updateMutation = useMutation(
    async (data: Partial<TCompanySettingsUpdate>) => {
      const response = await companySettingsData.update(data);
      return response.data;
    },
    {
      onSuccess: (data) => {
        queryClient.setQueryData(QUERY_KEYS.COMPANY_SETTINGS, data.data);
        toast.success(data.message || t('messages.saved'));
      },
      onError: (err: any) => {
        toast.error(err.response?.data?.message || t('messages.saveError'));
      },
    }
  );

  // Logo upload mutation
  const uploadLogoMutation = useMutation(
    async (file: File) => {
      const response = await companySettingsData.uploadLogo(file);
      return response.data;
    },
    {
      onSuccess: (data) => {
        queryClient.setQueryData(QUERY_KEYS.COMPANY_SETTINGS, data.data);
        toast.success(data.message || t('messages.logoUploaded'));
      },
      onError: (err: any) => {
        toast.error(
          err.response?.data?.message || t('messages.logoUploadError')
        );
      },
    }
  );

  // Delete logo mutation
  const deleteLogoMutation = useMutation(
    async () => {
      const response = await companySettingsData.deleteLogo();
      return response.data;
    },
    {
      onSuccess: (data) => {
        queryClient.setQueryData(QUERY_KEYS.COMPANY_SETTINGS, data.data);
        toast.success(data.message || t('messages.logoDeleted'));
        closeModal();
      },
      onError: (err: any) => {
        toast.error(
          err.response?.data?.message || t('messages.logoDeleteError')
        );
      },
    }
  );

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<CompanySettingsFormData>({
    resolver: zodResolver(companySettingsSchema),
    defaultValues: companySettingsDefaultValues,
    mode: 'onChange',
  });

  // Reset form when settings load
  useEffect(() => {
    if (settings) {
      reset({
        company_name: settings.company_name || '',
        company_email: settings.company_email || '',
        company_website: settings.company_website || '',
        company_phone_1: settings.company_phone_1 || '',
        company_phone_2: settings.company_phone_2 || '',
        address: settings.address || '',
        city: settings.city || '',
        postcode: settings.postcode || '',
        country: settings.country || '',
        tax_id: settings.tax_id || '',
        vat_number: settings.vat_number || '',
        registration_number: settings.registration_number || '',
        registration_court: settings.registration_court || '',
        managing_directors: settings.managing_directors || '',
        facebook_url: settings.facebook_url || '',
        instagram_url: settings.instagram_url || '',
        twitter_url: settings.twitter_url || '',
        linkedin_url: settings.linkedin_url || '',
        youtube_url: settings.youtube_url || '',
        tiktok_url: settings.tiktok_url || '',
        primary_color: settings.primary_color || '',
        secondary_color: settings.secondary_color || '',
        bank_name: settings.bank_name || '',
        bank_iban: settings.bank_iban || '',
        bank_bic: settings.bank_bic || '',
        bank_account_holder: settings.bank_account_holder || '',
        default_student_credit_limit: settings.default_student_credit_limit
          ? Number(settings.default_student_credit_limit)
          : 500,
        default_benefactor_credit_limit: settings.default_benefactor_credit_limit
          ? Number(settings.default_benefactor_credit_limit)
          : 500,
        billing_timing: settings.billing_timing || 'IMMEDIATE',
        // Opening Hours
        monday_is_open: settings.monday_is_open ?? true,
        monday_open_time: settings.monday_open_time || '09:00',
        monday_close_time: settings.monday_close_time || '18:00',
        tuesday_is_open: settings.tuesday_is_open ?? true,
        tuesday_open_time: settings.tuesday_open_time || '09:00',
        tuesday_close_time: settings.tuesday_close_time || '18:00',
        wednesday_is_open: settings.wednesday_is_open ?? true,
        wednesday_open_time: settings.wednesday_open_time || '09:00',
        wednesday_close_time: settings.wednesday_close_time || '18:00',
        thursday_is_open: settings.thursday_is_open ?? true,
        thursday_open_time: settings.thursday_open_time || '09:00',
        thursday_close_time: settings.thursday_close_time || '18:00',
        friday_is_open: settings.friday_is_open ?? true,
        friday_open_time: settings.friday_open_time || '09:00',
        friday_close_time: settings.friday_close_time || '18:00',
        saturday_is_open: settings.saturday_is_open ?? false,
        saturday_open_time: settings.saturday_open_time || '',
        saturday_close_time: settings.saturday_close_time || '',
        sunday_is_open: settings.sunday_is_open ?? false,
        sunday_open_time: settings.sunday_open_time || '',
        sunday_close_time: settings.sunday_close_time || '',
      });
    }
  }, [settings, reset]);

  const onSubmit = (data: CompanySettingsFormData) => {
    if (!settings) return;

    // Only send fields that have changed
    const changedFields: Partial<TCompanySettingsUpdate> = {};

    // Helper to normalize values for comparison (treat empty string as null)
    const normalize = (val: string | number | boolean | null | undefined) => {
      if (val === '' || val === undefined) return null;
      return val;
    };

    // Check if field is a boolean opening hours field
    const isBooleanField = (field: string) => field.endsWith('_is_open');

    // Compare each field and only include changed ones
    const fieldsToCheck: (keyof CompanySettingsFormData)[] = [
      'company_name',
      'company_email',
      'company_website',
      'company_phone_1',
      'company_phone_2',
      'address',
      'city',
      'postcode',
      'country',
      'tax_id',
      'vat_number',
      'registration_number',
      'registration_court',
      'managing_directors',
      'facebook_url',
      'instagram_url',
      'twitter_url',
      'linkedin_url',
      'youtube_url',
      'tiktok_url',
      'primary_color',
      'secondary_color',
      'bank_name',
      'bank_iban',
      'bank_bic',
      'bank_account_holder',
      'default_student_credit_limit',
      'default_benefactor_credit_limit',
      'billing_timing',
      // Opening Hours
      'monday_is_open',
      'monday_open_time',
      'monday_close_time',
      'tuesday_is_open',
      'tuesday_open_time',
      'tuesday_close_time',
      'wednesday_is_open',
      'wednesday_open_time',
      'wednesday_close_time',
      'thursday_is_open',
      'thursday_open_time',
      'thursday_close_time',
      'friday_is_open',
      'friday_open_time',
      'friday_close_time',
      'saturday_is_open',
      'saturday_open_time',
      'saturday_close_time',
      'sunday_is_open',
      'sunday_open_time',
      'sunday_close_time',
    ];

    for (const field of fieldsToCheck) {
      // For credit limits, compare as numbers
      if (field === 'default_student_credit_limit' || field === 'default_benefactor_credit_limit') {
        const newNum = data[field] ?? null;
        const oldNum = settings[field] ? Number(settings[field]) : null;
        if (newNum !== oldNum) {
          (changedFields as Record<string, unknown>)[field] = newNum;
        }
      // For boolean fields (opening hours), compare directly
      } else if (isBooleanField(field)) {
        const newBool = data[field] as boolean;
        const oldBool = settings[field as keyof typeof settings] as boolean;
        if (newBool !== oldBool) {
          (changedFields as Record<string, unknown>)[field] = newBool;
        }
      } else {
        const newValue = normalize(data[field]);
        const oldValue = normalize(settings[field as keyof typeof settings] as string | number | null);
        if (newValue !== oldValue) {
          // For string fields, send null for empty values
          (changedFields as Record<string, unknown>)[field] = newValue;
        }
      }
    }

    // Only submit if there are changes
    if (Object.keys(changedFields).length === 0) {
      return;
    }

    updateMutation.mutate(changedFields);
  };

  // Log validation errors for debugging
  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      console.log('Form validation errors:', errors);
    }
  }, [errors]);

  // Dropzone for logo upload
  const onLogoDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        uploadLogoMutation.mutate(acceptedFiles[0]);
      }
    },
    [uploadLogoMutation]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: onLogoDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp'] },
    multiple: false,
    disabled: uploadLogoMutation.isLoading,
  });

  const handleDeleteLogo = () => {
    confirmationModal({
      title: t('logo.deleteTitle'),
      description: t('logo.deleteDescription'),
      confirmLabel: tCommon('delete'),
      confirmColor: 'danger',
      onConfirm: async () => {
        await deleteLogoMutation.mutateAsync();
      },
    });
  };

  const handleResetForm = () => {
    if (settings) {
      reset({
        company_name: settings.company_name || '',
        company_email: settings.company_email || '',
        company_website: settings.company_website || '',
        company_phone_1: settings.company_phone_1 || '',
        company_phone_2: settings.company_phone_2 || '',
        address: settings.address || '',
        city: settings.city || '',
        postcode: settings.postcode || '',
        country: settings.country || '',
        tax_id: settings.tax_id || '',
        vat_number: settings.vat_number || '',
        registration_number: settings.registration_number || '',
        registration_court: settings.registration_court || '',
        managing_directors: settings.managing_directors || '',
        facebook_url: settings.facebook_url || '',
        instagram_url: settings.instagram_url || '',
        twitter_url: settings.twitter_url || '',
        linkedin_url: settings.linkedin_url || '',
        youtube_url: settings.youtube_url || '',
        tiktok_url: settings.tiktok_url || '',
        primary_color: settings.primary_color || '',
        secondary_color: settings.secondary_color || '',
        bank_name: settings.bank_name || '',
        bank_iban: settings.bank_iban || '',
        bank_bic: settings.bank_bic || '',
        bank_account_holder: settings.bank_account_holder || '',
        default_student_credit_limit: settings.default_student_credit_limit
          ? Number(settings.default_student_credit_limit)
          : 500,
        default_benefactor_credit_limit: settings.default_benefactor_credit_limit
          ? Number(settings.default_benefactor_credit_limit)
          : 500,
        billing_timing: settings.billing_timing || 'IMMEDIATE',
        // Opening Hours
        monday_is_open: settings.monday_is_open ?? true,
        monday_open_time: settings.monday_open_time || '09:00',
        monday_close_time: settings.monday_close_time || '18:00',
        tuesday_is_open: settings.tuesday_is_open ?? true,
        tuesday_open_time: settings.tuesday_open_time || '09:00',
        tuesday_close_time: settings.tuesday_close_time || '18:00',
        wednesday_is_open: settings.wednesday_is_open ?? true,
        wednesday_open_time: settings.wednesday_open_time || '09:00',
        wednesday_close_time: settings.wednesday_close_time || '18:00',
        thursday_is_open: settings.thursday_is_open ?? true,
        thursday_open_time: settings.thursday_open_time || '09:00',
        thursday_close_time: settings.thursday_close_time || '18:00',
        friday_is_open: settings.friday_is_open ?? true,
        friday_open_time: settings.friday_open_time || '09:00',
        friday_close_time: settings.friday_close_time || '18:00',
        saturday_is_open: settings.saturday_is_open ?? false,
        saturday_open_time: settings.saturday_open_time || '',
        saturday_close_time: settings.saturday_close_time || '',
        sunday_is_open: settings.sunday_is_open ?? false,
        sunday_open_time: settings.sunday_open_time || '',
        sunday_close_time: settings.sunday_close_time || '',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader size="xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Text className="text-red-500">{t('messages.loadError')}</Text>
      </div>
    );
  }

  // Tab content components
  const renderBasicInfo = () => (
    <>
      <Title as="h3" className="mb-4 text-lg font-semibold">
        {t('tabs.basic')}
      </Title>
      <div className="grid gap-6 md:grid-cols-2">
        <Controller
          name="company_name"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.companyName')}
              placeholder={t('placeholders.companyName')}
              error={errors.company_name?.message}
            />
          )}
        />
        <Controller
          name="company_email"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.email')}
              type="email"
              placeholder={t('placeholders.email')}
              error={errors.company_email?.message}
            />
          )}
        />
        <Controller
          name="company_website"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.website')}
              placeholder={t('placeholders.website')}
              error={errors.company_website?.message}
            />
          )}
        />
        <Controller
          name="company_phone_1"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.phone1')}
              placeholder={t('placeholders.phone')}
              error={errors.company_phone_1?.message}
            />
          )}
        />
        <Controller
          name="company_phone_2"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.phone2')}
              placeholder={t('placeholders.phone')}
              error={errors.company_phone_2?.message}
            />
          )}
        />
      </div>
    </>
  );

  const renderOpeningHours = () => (
    <>
      <Title as="h3" className="mb-4 text-lg font-semibold">
        {t('tabs.openingHours')}
      </Title>
      <Text className="mb-6 text-sm text-gray-500">
        {t('openingHours.description')}
      </Text>
      <div className="flex flex-col gap-4">
        {daysOfWeek.map((day) => {
          const isOpenField = `${day.key}_is_open` as keyof CompanySettingsFormData;
          const openTimeField = `${day.key}_open_time` as keyof CompanySettingsFormData;
          const closeTimeField = `${day.key}_close_time` as keyof CompanySettingsFormData;
          const isOpen = watch(isOpenField);

          return (
            <div
              key={day.key}
              className="grid grid-cols-1 items-center gap-4 rounded-lg border border-gray-200 bg-gray-50 p-4 sm:grid-cols-4"
            >
              {/* Day toggle and name */}
              <div className="col-span-1 flex items-center gap-4">
                <Controller
                  name={isOpenField}
                  control={control}
                  render={({ field: { onChange, value } }) => (
                    <SwitchComponent
                      isSelected={value as boolean}
                      onChange={onChange}
                    />
                  )}
                />
                <Text className="font-medium text-gray-900">{day.label}</Text>
              </div>

              {/* Time selectors */}
              <div className="col-span-3 flex items-center gap-3">
                {isOpen ? (
                  <>
                    <div className="flex-1">
                      <label className="mb-1 block text-xs text-gray-500">
                        {t('openingHours.from')}
                      </label>
                      <Controller
                        name={openTimeField}
                        control={control}
                        render={({ field: { onChange, value } }) => (
                          <SelectDropdown
                            name={`${day.key}-open`}
                            onChange={onChange}
                            value={value as string}
                            selectedKeys={value as string}
                            aria-label={`${day.label} ${t('openingHours.from')}`}
                            options={timeOptions}
                            returnType="string"
                          />
                        )}
                      />
                    </div>
                    <Text className="mt-5 text-gray-400">—</Text>
                    <div className="flex-1">
                      <label className="mb-1 block text-xs text-gray-500">
                        {t('openingHours.to')}
                      </label>
                      <Controller
                        name={closeTimeField}
                        control={control}
                        render={({ field: { onChange, value } }) => (
                          <SelectDropdown
                            name={`${day.key}-close`}
                            onChange={onChange}
                            value={value as string}
                            selectedKeys={value as string}
                            aria-label={`${day.label} ${t('openingHours.to')}`}
                            options={timeOptions}
                            returnType="string"
                          />
                        )}
                      />
                    </div>
                  </>
                ) : (
                  <Text className="text-sm italic text-gray-400">
                    {t('openingHours.closed')}
                  </Text>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );

  const renderAddress = () => (
    <>
      <Title as="h3" className="mb-4 text-lg font-semibold">
        {t('tabs.address')}
      </Title>
      <div className="grid gap-6 md:grid-cols-2">
        <Controller
          name="address"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.address')}
              placeholder={t('placeholders.address')}
              error={errors.address?.message}
              className="md:col-span-2"
            />
          )}
        />
        <Controller
          name="postcode"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.postcode')}
              placeholder={t('placeholders.postcode')}
              error={errors.postcode?.message}
            />
          )}
        />
        <Controller
          name="city"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.city')}
              placeholder={t('placeholders.city')}
              error={errors.city?.message}
            />
          )}
        />
        <Controller
          name="country"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.country')}
              placeholder={t('placeholders.country')}
              error={errors.country?.message}
            />
          )}
        />
      </div>
    </>
  );

  const renderLegal = () => (
    <>
      <Title as="h3" className="mb-4 text-lg font-semibold">
        {t('tabs.legal')}
      </Title>
      <div className="grid gap-6 md:grid-cols-2">
        <Controller
          name="tax_id"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.taxId')}
              placeholder={t('placeholders.taxId')}
              error={errors.tax_id?.message}
            />
          )}
        />
        <Controller
          name="vat_number"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.vatNumber')}
              placeholder={t('placeholders.vatNumber')}
              error={errors.vat_number?.message}
            />
          )}
        />
        <Controller
          name="registration_number"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.registrationNumber')}
              placeholder={t('placeholders.registrationNumber')}
              error={errors.registration_number?.message}
            />
          )}
        />
        <Controller
          name="registration_court"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.registrationCourt')}
              placeholder={t('placeholders.registrationCourt')}
              error={errors.registration_court?.message}
            />
          )}
        />
        <Controller
          name="managing_directors"
          control={control}
          render={({ field }) => (
            <Textarea
              {...field}
              color="primary"
              label={t('fields.managingDirectors')}
              placeholder={t('placeholders.managingDirectors')}
              error={errors.managing_directors?.message}
              className="md:col-span-2"
            />
          )}
        />
      </div>
    </>
  );

  const renderSocialMedia = () => (
    <>
      <Title as="h3" className="mb-4 text-lg font-semibold">
        {t('tabs.social')}
      </Title>
      <div className="grid gap-6 md:grid-cols-2">
        <Controller
          name="facebook_url"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label="Facebook"
              placeholder="https://facebook.com/yourcompany"
              error={errors.facebook_url?.message}
            />
          )}
        />
        <Controller
          name="instagram_url"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label="Instagram"
              placeholder="https://instagram.com/yourcompany"
              error={errors.instagram_url?.message}
            />
          )}
        />
        <Controller
          name="twitter_url"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label="X (Twitter)"
              placeholder="https://twitter.com/yourcompany"
              error={errors.twitter_url?.message}
            />
          )}
        />
        <Controller
          name="linkedin_url"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label="LinkedIn"
              placeholder="https://linkedin.com/company/yourcompany"
              error={errors.linkedin_url?.message}
            />
          )}
        />
        <Controller
          name="youtube_url"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label="YouTube"
              placeholder="https://youtube.com/@yourcompany"
              error={errors.youtube_url?.message}
            />
          )}
        />
        <Controller
          name="tiktok_url"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label="TikTok"
              placeholder="https://tiktok.com/@yourcompany"
              error={errors.tiktok_url?.message}
            />
          )}
        />
      </div>
    </>
  );

  const renderBranding = () => (
    <>
      <Title as="h3" className="mb-4 text-lg font-semibold">
        {t('tabs.branding')}
      </Title>

      {/* Logo Upload Section */}
      <div className="space-y-4">
        <div>
          <Text className="font-medium text-gray-900">{t('logo.title')}</Text>
          <Text className="mt-1 text-sm text-gray-500">
            {t('logo.description')}
          </Text>
        </div>

        {settings?.logo_file?.url ? (
          // Show existing logo with actions
          <div className="flex items-center gap-6 rounded-xl border border-gray-200 bg-gray-50 p-6 dark:bg-gray-30">
            <div className="relative h-28 w-28 flex-shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-0">
              <Image
                src={settings.logo_file.url}
                alt={t('logo.altText')}
                fill
                className="object-contain p-2"
              />
            </div>
            <div className="flex flex-1 flex-col gap-3">
              <Text className="text-sm text-gray-600">{t('logo.maxSize')}</Text>
              <div className="flex items-center gap-3">
                <div {...getRootProps()}>
                  <input {...getInputProps()} />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={uploadLogoMutation.isLoading}
                    isLoading={uploadLogoMutation.isLoading}
                  >
                    {!uploadLogoMutation.isLoading && (
                      <PiUploadSimpleBold className="mr-1.5 h-4 w-4" />
                    )}
                    {t('logo.upload')}
                  </Button>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  color="danger"
                  size="sm"
                  onClick={handleDeleteLogo}
                  disabled={deleteLogoMutation.isLoading}
                  isLoading={deleteLogoMutation.isLoading}
                >
                  {!deleteLogoMutation.isLoading && (
                    <PiTrashBold className="mr-1.5 h-4 w-4" />
                  )}
                  {t('logo.remove')}
                </Button>
              </div>
            </div>
          </div>
        ) : (
          // Dropzone upload area
          <div
            {...getRootProps()}
            className={cn(
              'flex cursor-pointer flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed px-6 py-10 transition-all duration-200',
              isDragActive
                ? 'border-primary bg-primary/5'
                : 'border-gray-300 bg-gray-50 hover:border-primary hover:bg-gray-100',
              uploadLogoMutation.isLoading && 'cursor-not-allowed opacity-60'
            )}
          >
            <input {...getInputProps()} />
            {uploadLogoMutation.isLoading ? (
              <>
                <Loader size="lg" />
                <Text className="text-sm font-medium text-gray-600">
                  {t('logo.uploading')}
                </Text>
              </>
            ) : (
              <>
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                  <PiUploadSimpleBold className="h-8 w-8 text-gray-400" />
                </div>
                <div className="text-center">
                  <Text className="text-sm font-medium text-gray-700">
                    {isDragActive ? t('logo.dropHere') : t('logo.dragOrClick')}
                  </Text>
                  <Text className="mt-1 text-xs text-gray-400">
                    {t('logo.maxSize')}
                  </Text>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Colors Section */}
      <div className="mt-8">
        <Text className="mb-4 font-medium text-gray-900">
          {t('colors.title')}
        </Text>
        <div className="grid gap-6 md:grid-cols-2">
          <Controller
            name="primary_color"
            control={control}
            render={({ field }) => (
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:bg-gray-30">
                <label className="mb-3 block text-sm font-medium text-gray-700">
                  {t('colors.primary')}
                </label>
                <div className="flex items-center gap-4">
                  <motion.div
                    className="relative"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.15 }}
                  >
                    <input
                      type="color"
                      value={field.value || '#003D82'}
                      onChange={(e) => field.onChange(e.target.value)}
                      className="h-12 w-12 cursor-pointer rounded-lg border-2 border-gray-200 bg-transparent p-0.5"
                    />
                  </motion.div>
                  <Input
                    {...field}
                    color="primary"
                    placeholder="#003D82"
                    error={errors.primary_color?.message}
                    className="flex-1"
                  />
                </div>
              </div>
            )}
          />
          <Controller
            name="secondary_color"
            control={control}
            render={({ field }) => (
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:bg-gray-30">
                <label className="mb-3 block text-sm font-medium text-gray-700">
                  {t('colors.secondary')}
                </label>
                <div className="flex items-center gap-4">
                  <motion.div
                    className="relative"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.15 }}
                  >
                    <input
                      type="color"
                      value={field.value || '#00A8CC'}
                      onChange={(e) => field.onChange(e.target.value)}
                      className="h-12 w-12 cursor-pointer rounded-lg border-2 border-gray-200 bg-transparent p-0.5"
                    />
                  </motion.div>
                  <Input
                    {...field}
                    color="primary"
                    placeholder="#00A8CC"
                    error={errors.secondary_color?.message}
                    className="flex-1"
                  />
                </div>
              </div>
            )}
          />
        </div>
      </div>
    </>
  );

  const renderBanking = () => (
    <>
      <Title as="h3" className="mb-4 text-lg font-semibold">
        {t('tabs.banking')}
      </Title>
      <Text className="mb-4 text-sm text-gray-500">
        {t('banking.description')}
      </Text>
      <div className="grid gap-6 md:grid-cols-2">
        <Controller
          name="bank_name"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.bankName')}
              placeholder={t('placeholders.bankName')}
              error={errors.bank_name?.message}
            />
          )}
        />
        <Controller
          name="bank_account_holder"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.accountHolder')}
              placeholder={t('placeholders.accountHolder')}
              error={errors.bank_account_holder?.message}
            />
          )}
        />
        <Controller
          name="bank_iban"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.iban')}
              placeholder={t('placeholders.iban')}
              error={errors.bank_iban?.message}
            />
          )}
        />
        <Controller
          name="bank_bic"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.bic')}
              placeholder={t('placeholders.bic')}
              error={errors.bank_bic?.message}
            />
          )}
        />
      </div>
    </>
  );

  const renderFinancial = () => (
    <>
      <Title as="h3" className="mb-4 text-lg font-semibold">
        {t('tabs.financial')}
      </Title>
      <Text className="mb-10 text-sm text-gray-500">
        {t('financial.description')}
      </Text>
      <div className="grid gap-8 md:grid-cols-2">
        <Controller
          name="default_student_credit_limit"
          control={control}
          render={({ field }) => (
            <MoneyInput
              label={t('financial.studentCreditLimit')}
              value={field.value ?? 500}
              onValueChange={(val) => field.onChange(val ?? 500)}
              placeholder="€ 500,00"
              errorMessage={errors.default_student_credit_limit?.message}
              minValue={0}
              maxValue={999999.99}
            />
          )}
        />
        <Controller
          name="default_benefactor_credit_limit"
          control={control}
          render={({ field }) => (
            <MoneyInput
              label={t('financial.benefactorCreditLimit')}
              value={field.value ?? 500}
              onValueChange={(val) => field.onChange(val ?? 500)}
              placeholder="€ 500,00"
              errorMessage={errors.default_benefactor_credit_limit?.message}
              minValue={0}
              maxValue={999999.99}
            />
          )}
        />
      </div>

      {/* Note about credit limits */}
      <div className="mt-6 rounded-lg border border-blue-200 bg-blue-50 p-4">
        <Text className="text-sm text-blue-800">
          {t('financial.note')}
        </Text>
      </div>

      {/* Billing Timing Section */}
      <div className="mt-10 border-t border-gray-200 pt-8">
        <Text className="mb-2 font-medium text-gray-900">
          {t('financial.billingTiming.title')}
        </Text>
        <Text className="mb-6 text-sm text-gray-500">
          {t('financial.billingTiming.description')}
        </Text>
        <Controller
          name="billing_timing"
          control={control}
          render={({ field }) => (
            <div className="space-y-4">
              <label
                className={cn(
                  'flex cursor-pointer items-start gap-4 rounded-lg border-2 p-4 transition-all',
                  field.value === 'IMMEDIATE'
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-gray-300'
                )}
              >
                <input
                  type="radio"
                  name="billing_timing"
                  value="IMMEDIATE"
                  checked={field.value === 'IMMEDIATE'}
                  onChange={() => field.onChange('IMMEDIATE')}
                  className="mt-1 h-4 w-4 text-primary focus:ring-primary"
                />
                <div className="flex-1">
                  <Text className="font-medium text-gray-900">
                    {t('financial.billingTiming.immediate')}
                  </Text>
                  <Text className="mt-1 text-sm text-gray-500">
                    {t('financial.billingTiming.immediateDesc')}
                  </Text>
                </div>
              </label>
              <label
                className={cn(
                  'flex cursor-pointer items-start gap-4 rounded-lg border-2 p-4 transition-all',
                  field.value === 'ON_COMPLETION'
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-gray-300'
                )}
              >
                <input
                  type="radio"
                  name="billing_timing"
                  value="ON_COMPLETION"
                  checked={field.value === 'ON_COMPLETION'}
                  onChange={() => field.onChange('ON_COMPLETION')}
                  className="mt-1 h-4 w-4 text-primary focus:ring-primary"
                />
                <div className="flex-1">
                  <Text className="font-medium text-gray-900">
                    {t('financial.billingTiming.onCompletion')}
                  </Text>
                  <Text className="mt-1 text-sm text-gray-500">
                    {t('financial.billingTiming.onCompletionDesc')}
                  </Text>
                </div>
              </label>
            </div>
          )}
        />
      </div>
    </>
  );

  const getTabContent = () => {
    switch (selectedTab) {
      case 'basic':
        return renderBasicInfo();
      case 'openingHours':
        return renderOpeningHours();
      case 'address':
        return renderAddress();
      case 'legal':
        return renderLegal();
      case 'social':
        return renderSocialMedia();
      case 'branding':
        return renderBranding();
      case 'banking':
        return renderBanking();
      case 'financial':
        return renderFinancial();
      default:
        return renderBasicInfo();
    }
  };

  return (
    <div className="@container">
      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title={t('title')}
        description={t('description')}
        titleClassName="text-xl font-semibold"
      />

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6">
        {/* Custom Tab List */}
        <div className="flex space-x-1 rounded-xl bg-gray-100  p-1">
          {tabs.map((tab) => (
            <motion.button
              key={tab.id}
              type="button"
              onClick={() => setSelectedTab(tab.id)}
              className={cn(
                'relative flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-medium leading-5 outline-none',
                selectedTab === tab.id
                  ? 'text-primary'
                  : 'text-gray-600 hover:text-gray-900'
              )}
              whileHover={{ scale: selectedTab === tab.id ? 1 : 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
            >
              {selectedTab === tab.id && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 rounded-lg bg-gray-0 shadow-md"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                <tab.icon className="h-5 w-5" />
                <span className="hidden sm:inline">{tab.name}</span>
              </span>
            </motion.button>
          ))}
        </div>

        {/* Tab Content with AnimatePresence */}
        <div className="mt-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedTab}
              variants={tabContentVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="space-y-6 rounded-xl bg-gray-0 p-6 shadow"
            >
              {getTabContent()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Action Buttons at Bottom */}
        <div className="mt-8 flex items-center justify-end gap-4 border-t border-gray-200 pt-6">
          <Button
            type="button"
            variant="outline"
            onClick={handleResetForm}
            disabled={!isDirty || updateMutation.isLoading || isSubmitting}
          >
            {tForms('buttons.reset')}
          </Button>
          <Button
            type="submit"
            isLoading={updateMutation.isLoading || isSubmitting}
            disabled={!isDirty || Object.keys(errors).length > 0}
            color="primary"
          >
            {tForms('buttons.save')}
          </Button>
        </div>
      </form>
    </div>
  );
}
