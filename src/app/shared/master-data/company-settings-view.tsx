'use client';

import { useEffect, useMemo, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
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
  PiUploadSimpleBold,
  PiTrashBold,
  PiClockBold,
  PiCreditCardBold,
  PiCalendarCheckBold,
  PiCalendarBlankBold,
  PiWarningBold,
  PiNotePencilBold,
} from 'react-icons/pi';
import StripeSettingsTab from './stripe-settings-tab';
import HorizontalFormBlockWrapper from './horiozontal-block';
import Image from 'next/image';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useTranslations } from 'next-intl';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { QUERY_KEYS } from '@/config/query-config';
import { generateTimes } from '@/utils/times';
import { getSelectOptions } from '@/utils/format-select-options';
import SwitchComponent from '@/components/ui/switch-component';
import QuantityInput from '@/components/ui/quantity-input';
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

// Valid tab IDs for type safety
const VALID_TABS = [
  'basic',
  'openingHours',
  'scheduling',
  'leaveManagement',
  'address',
  'legal',
  'social',
  'branding',
  'payments',
  'adk',
] as const;

// Leave type keys for the approval toggles
const LEAVE_TYPE_KEYS = [
  { field: 'leave_approval_vacation' as const, labelKey: 'leaveManagement.types.vacation', descKey: 'leaveManagement.types.vacationDesc' },
  { field: 'leave_approval_sick_leave' as const, labelKey: 'leaveManagement.types.sickLeave', descKey: 'leaveManagement.types.sickLeaveDesc' },
  { field: 'leave_approval_personal_day' as const, labelKey: 'leaveManagement.types.personalDay', descKey: 'leaveManagement.types.personalDayDesc' },
  { field: 'leave_approval_training' as const, labelKey: 'leaveManagement.types.training', descKey: 'leaveManagement.types.trainingDesc' },
  { field: 'leave_approval_other' as const, labelKey: 'leaveManagement.types.other', descKey: 'leaveManagement.types.otherDesc' },
];
type TabId = (typeof VALID_TABS)[number];

interface CompanySettingsViewProps {
  /** Initial tab from URL route parameter */
  initialTab?: string;
}

export default function CompanySettingsView({
  initialTab = 'basic',
}: CompanySettingsViewProps) {
  const t = useTranslations('companySettings');
  const tForms = useTranslations('forms');
  const queryClient = useQueryClient();
  const router = useRouter();

  // Validate and normalize the tab from URL
  const selectedTab: TabId = VALID_TABS.includes(initialTab as TabId)
    ? (initialTab as TabId)
    : 'basic';

  const { openModal, closeModal } = useStackedModal();
  const { canUpdate } = useEntityPermissions('companySettings');
  const { showError } = useFeedbackModal();

  // Navigate to a different tab using the URL
  const handleTabChange = useCallback(
    (tabId: string) => {
      router.push(`/fs-manager/master-data/company/${tabId}`);
    },
    [router]
  );

  // Validation schema with translated messages
  const companySettingsSchema = useMemo(
    () => createCompanySettingsSchema(t),
    [t]
  );

  const tabs = useMemo(
    () => [
      { id: 'basic', name: t('tabs.basic'), icon: PiBuildingsBold },
      { id: 'openingHours', name: t('tabs.openingHours'), icon: PiClockBold },
      { id: 'scheduling', name: t('tabs.scheduling'), icon: PiCalendarCheckBold },
      { id: 'leaveManagement', name: t('tabs.leaveManagement'), icon: PiCalendarBlankBold },
      { id: 'address', name: t('tabs.address'), icon: PiMapPinBold },
      { id: 'legal', name: t('tabs.legal'), icon: PiScalesBold },
      { id: 'social', name: t('tabs.social'), icon: PiShareNetworkBold },
      { id: 'branding', name: t('tabs.branding'), icon: PiPaletteBold },
      { id: 'payments', name: t('tabs.payments'), icon: PiCreditCardBold },
      { id: 'adk', name: t('tabs.adk'), icon: PiNotePencilBold },
    ],
    [t]
  );

  // Time options for opening hours (30-minute intervals)
  const timeOptions = useMemo(
    () =>
      getSelectOptions(generateTimes(30, '00:00', '24:00'), 'value', 'value'),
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
  } = useQuery({
    queryKey: [QUERY_KEYS.COMPANY_SETTINGS],
    queryFn: async () => {
      const response = await companySettingsData.get();
      return response.data;
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async (data: Partial<TCompanySettingsUpdate>) => {
      const response = await companySettingsData.update(data);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData([QUERY_KEYS.COMPANY_SETTINGS], data.data);
      reset(getFormValuesFromSettings(data.data));
      toast.success(data.message || t('messages.saved'));
    },
    onError: (err: any) => {
      showError(
        err.response?.data?.message || err.message || t('messages.saveError'),
        { title: t('error') }
      );
    },
  });

  // Logo upload mutation
  const uploadLogoMutation = useMutation({
    mutationFn: async (file: File) => {
      const response = await companySettingsData.uploadLogo(file);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData([QUERY_KEYS.COMPANY_SETTINGS], data.data);
      toast.success(data.message || t('messages.logoUploaded'));
    },
    onError: (err: any) => {
      showError(
        err.response?.data?.message ||
          err.message ||
          t('messages.logoUploadError'),
        { title: t('error') }
      );
    },
  });

  // Delete logo mutation
  const deleteLogoMutation = useMutation({
    mutationFn: async () => {
      const response = await companySettingsData.deleteLogo();
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData([QUERY_KEYS.COMPANY_SETTINGS], data.data);
      toast.success(data.message || t('messages.logoDeleted'));
      closeModal();
    },
    onError: (err: any) => {
      showError(
        err.response?.data?.message ||
          err.message ||
          t('messages.logoDeleteError'),
        { title: t('error') }
      );
    },
  });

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

  // Helper function to transform settings into form values
  const getFormValuesFromSettings = useCallback(
    (settingsData: typeof settings): CompanySettingsFormData => ({
      company_name: settingsData?.company_name || '',
      company_email: settingsData?.company_email || '',
      company_website: settingsData?.company_website || '',
      company_phone_1: settingsData?.company_phone_1 || '',
      company_phone_2: settingsData?.company_phone_2 || '',
      address: settingsData?.address || '',
      city: settingsData?.city || '',
      postcode: settingsData?.postcode || '',
      country: settingsData?.country || '',
      tax_id: settingsData?.tax_id || '',
      vat_number: settingsData?.vat_number || '',
      registration_number: settingsData?.registration_number || '',
      registration_court: settingsData?.registration_court || '',
      managing_directors: settingsData?.managing_directors || '',
      // Legal Document URLs
      privacy_policy_url: settingsData?.privacy_policy_url || '',
      terms_of_service_url: settingsData?.terms_of_service_url || '',
      imprint_url: settingsData?.imprint_url || '',
      facebook_url: settingsData?.facebook_url || '',
      instagram_url: settingsData?.instagram_url || '',
      twitter_url: settingsData?.twitter_url || '',
      linkedin_url: settingsData?.linkedin_url || '',
      youtube_url: settingsData?.youtube_url || '',
      tiktok_url: settingsData?.tiktok_url || '',
      primary_color: settingsData?.primary_color || '',
      secondary_color: settingsData?.secondary_color || '',
      // Opening Hours
      monday_is_open: settingsData?.monday_is_open ?? true,
      monday_open_time: settingsData?.monday_open_time || '09:00',
      monday_close_time: settingsData?.monday_close_time || '18:00',
      tuesday_is_open: settingsData?.tuesday_is_open ?? true,
      tuesday_open_time: settingsData?.tuesday_open_time || '09:00',
      tuesday_close_time: settingsData?.tuesday_close_time || '18:00',
      wednesday_is_open: settingsData?.wednesday_is_open ?? true,
      wednesday_open_time: settingsData?.wednesday_open_time || '09:00',
      wednesday_close_time: settingsData?.wednesday_close_time || '18:00',
      thursday_is_open: settingsData?.thursday_is_open ?? true,
      thursday_open_time: settingsData?.thursday_open_time || '09:00',
      thursday_close_time: settingsData?.thursday_close_time || '18:00',
      friday_is_open: settingsData?.friday_is_open ?? true,
      friday_open_time: settingsData?.friday_open_time || '09:00',
      friday_close_time: settingsData?.friday_close_time || '18:00',
      saturday_is_open: settingsData?.saturday_is_open ?? false,
      saturday_open_time: settingsData?.saturday_open_time || '',
      saturday_close_time: settingsData?.saturday_close_time || '',
      sunday_is_open: settingsData?.sunday_is_open ?? false,
      sunday_open_time: settingsData?.sunday_open_time || '',
      sunday_close_time: settingsData?.sunday_close_time || '',
      // Vehicle Buffer
      vehicle_buffer_enabled: settingsData?.vehicle_buffer_enabled ?? false,
      vehicle_buffer_minutes: settingsData?.vehicle_buffer_minutes ?? 15,
      // Leave Management — parse JSON string into individual booleans
      ...(() => {
        let approvalTypes: string[] = ['VACATION', 'PERSONAL_DAY'];
        try {
          if (settingsData?.leave_types_requiring_approval) {
            approvalTypes = JSON.parse(settingsData.leave_types_requiring_approval) as string[];
          }
        } catch { /* use defaults */ }
        return {
          leave_approval_vacation: approvalTypes.includes('VACATION'),
          leave_approval_sick_leave: approvalTypes.includes('SICK_LEAVE'),
          leave_approval_personal_day: approvalTypes.includes('PERSONAL_DAY'),
          leave_approval_training: approvalTypes.includes('TRAINING'),
          leave_approval_other: approvalTypes.includes('OTHER'),
        };
      })(),
      // ADK (Ausbildungsdiagrammkarte)
      adk_enabled: settingsData?.adk_enabled ?? true,
      adk_student_notes_visible: settingsData?.adk_student_notes_visible ?? false,
      adk_prompt_after_completion: settingsData?.adk_prompt_after_completion ?? true,
      // Email Override
      email_override_enabled: settingsData?.email_override_enabled ?? false,
      email_override_address: settingsData?.email_override_address || '',
    }),
    []
  );

  // Reset form when settings load (skip if user is actively editing)
  useEffect(() => {
    if (settings && !isDirty) {
      reset(getFormValuesFromSettings(settings));
    }
  }, [settings, reset, getFormValuesFromSettings, isDirty]);

  const onSubmit = (data: CompanySettingsFormData) => {
    if (!settings) return;

    // Only send fields that have changed
    const changedFields: Partial<TCompanySettingsUpdate> = {};

    // Helper to normalize values for comparison (treat empty string as null)
    const normalize = (val: string | number | boolean | null | undefined) => {
      if (val === '' || val === undefined) return null;
      return val;
    };

    // Check if field is a boolean field (opening hours, toggles)
    const isBooleanField = (field: string) =>
      field.endsWith('_is_open') ||
      field === 'vehicle_buffer_enabled' ||
      field === 'email_override_enabled' ||
      field === 'adk_enabled' ||
      field === 'adk_student_notes_visible' ||
      field === 'adk_prompt_after_completion';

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
      // Legal Document URLs
      'privacy_policy_url',
      'terms_of_service_url',
      'imprint_url',
      'facebook_url',
      'instagram_url',
      'twitter_url',
      'linkedin_url',
      'youtube_url',
      'tiktok_url',
      'primary_color',
      'secondary_color',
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
      // Vehicle Buffer
      'vehicle_buffer_enabled',
      'vehicle_buffer_minutes',
      // Email Override
      'email_override_enabled',
      'email_override_address',
      // ADK (Ausbildungsdiagrammkarte)
      'adk_enabled',
      'adk_student_notes_visible',
      'adk_prompt_after_completion',
    ];

    for (const field of fieldsToCheck) {
      // For boolean fields (opening hours), compare directly
      if (isBooleanField(field)) {
        const newBool = data[field] as boolean;
        const oldBool = settings[field as keyof typeof settings] as boolean;
        if (newBool !== oldBool) {
          (changedFields as Record<string, unknown>)[field] = newBool;
        }
      } else {
        const newValue = normalize(data[field]);
        const oldValue = normalize(
          settings[field as keyof typeof settings] as string | number | null
        );
        if (newValue !== oldValue) {
          // For string fields, send null for empty values
          (changedFields as Record<string, unknown>)[field] = newValue;
        }
      }
    }

    // Handle leave_types_requiring_approval — serialize booleans to JSON string
    const leaveApprovalTypes: string[] = [];
    if (data.leave_approval_vacation) leaveApprovalTypes.push('VACATION');
    if (data.leave_approval_sick_leave) leaveApprovalTypes.push('SICK_LEAVE');
    if (data.leave_approval_personal_day) leaveApprovalTypes.push('PERSONAL_DAY');
    if (data.leave_approval_training) leaveApprovalTypes.push('TRAINING');
    if (data.leave_approval_other) leaveApprovalTypes.push('OTHER');
    const newLeaveApprovalJson = JSON.stringify(leaveApprovalTypes);
    const oldLeaveApprovalJson = settings.leave_types_requiring_approval || '["VACATION","PERSONAL_DAY"]';
    if (newLeaveApprovalJson !== oldLeaveApprovalJson) {
      (changedFields as Record<string, unknown>).leave_types_requiring_approval = newLeaveApprovalJson;
    }

    // Only submit if there are changes
    if (Object.keys(changedFields).length === 0) {
      return;
    }

    updateMutation.mutate(changedFields);
  };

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
    disabled: uploadLogoMutation.isPending || !canUpdate,
  });

  const handleDeleteLogo = () => {
    openModal(
      <DeleteConfirmationModal
        title={t('logo.deleteTitle')}
        description={t('logo.deleteDescription')}
        itemName={t('logo.title')}
        onConfirm={async () => {
          await deleteLogoMutation.mutateAsync();
        }}
        onClose={closeModal}
      />,
      {
        size: 'md',
        isOpen: true,
      }
    );
  };

  const handleResetForm = () => {
    if (settings) {
      reset(getFormValuesFromSettings(settings));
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

      {/* Email Override Section */}
      <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-6">
        <Title as="h4" className="mb-1 text-base font-semibold">
          {t('emailOverride.title')}
        </Title>
        <Text className="mb-6 text-sm text-gray-500">
          {t('emailOverride.description')}
        </Text>

        {/* Warning Banner - shown when override is active */}
        {emailOverrideEnabled && emailOverrideAddress && (
          <div className="mb-6 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30">
            <PiWarningBold className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-500 dark:text-amber-400" />
            <div>
              <Text className="font-medium text-amber-700 dark:text-amber-300">
                {t('emailOverride.warning')}
              </Text>
              <Text className="mt-0.5 text-sm text-amber-600 dark:text-amber-400">
                {t('emailOverride.warningDescription', { email: emailOverrideAddress })}
              </Text>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-6">
          {/* Toggle */}
          <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-0 p-4">
            <div>
              <Text className="font-medium text-gray-900">
                {t('emailOverride.enabled')}
              </Text>
            </div>
            <Controller
              name="email_override_enabled"
              control={control}
              render={({ field: { onChange, value } }) => (
                <SwitchComponent
                  isSelected={value as boolean}
                  onChange={onChange}
                />
              )}
            />
          </div>

          {/* Email input - only shown when enabled */}
          {emailOverrideEnabled && (
            <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
              <Controller
                name="email_override_address"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    color="primary"
                    type="email"
                    label={t('emailOverride.address')}
                    placeholder={t('emailOverride.addressPlaceholder')}
                    error={errors.email_override_address?.message}
                  />
                )}
              />
            </div>
          )}
        </div>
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
          const isOpenField =
            `${day.key}_is_open` as keyof CompanySettingsFormData;
          const openTimeField =
            `${day.key}_open_time` as keyof CompanySettingsFormData;
          const closeTimeField =
            `${day.key}_close_time` as keyof CompanySettingsFormData;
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
                            aria-label={`${day.label} ${t(
                              'openingHours.from'
                            )}`}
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

  const bufferEnabled = watch('vehicle_buffer_enabled');
  const emailOverrideEnabled = watch('email_override_enabled');
  const emailOverrideAddress = watch('email_override_address');

  const renderScheduling = () => (
    <>
      <Title as="h3" className="mb-4 text-lg font-semibold">
        {t('tabs.scheduling')}
      </Title>

      {/* Vehicle Buffer Section */}
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-6">
        <Title as="h4" className="mb-1 text-base font-semibold">
          {t('scheduling.vehicleBuffer.title')}
        </Title>
        <Text className="mb-6 text-sm text-gray-500">
          {t('scheduling.vehicleBuffer.description')}
        </Text>

        <div className="flex flex-col gap-6">
          {/* Toggle */}
          <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-0 p-4">
            <div>
              <Text className="font-medium text-gray-900">
                {t('scheduling.vehicleBuffer.enabled')}
              </Text>
              <Text className="mt-0.5 text-sm text-gray-500">
                {t('scheduling.vehicleBuffer.enabledDesc')}
              </Text>
            </div>
            <Controller
              name="vehicle_buffer_enabled"
              control={control}
              render={({ field: { onChange, value } }) => (
                <SwitchComponent
                  isSelected={value as boolean}
                  onChange={onChange}
                />
              )}
            />
          </div>

          {/* Minutes input - only shown when enabled */}
          {bufferEnabled && (
            <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
              <Controller
                name="vehicle_buffer_minutes"
                control={control}
                render={({ field }) => (
                  <QuantityInput
                    name={field.name}
                    onBlur={field.onBlur}
                    defaultValue={field.value as number}
                    onChange={field.onChange}
                    label={`${t('scheduling.vehicleBuffer.minutes')} (${t('scheduling.vehicleBuffer.minutesSuffix')})`}
                    error={errors.vehicle_buffer_minutes?.message}
                    min={1}
                    minDecrement={1}
                    incrementBy={5}
                  />
                )}
              />
              <Text className="mt-3 text-xs text-gray-400">
                {t('scheduling.vehicleBuffer.hint')}
              </Text>
            </div>
          )}
        </div>
      </div>
    </>
  );

  const renderLeaveManagement = () => (
    <>
      <Title as="h3" className="mb-4 text-lg font-semibold">
        {t('tabs.leaveManagement')}
      </Title>

      <div className="rounded-lg border border-gray-200 bg-gray-50 p-6">
        <Title as="h4" className="mb-1 text-base font-semibold">
          {t('leaveManagement.approvalTitle')}
        </Title>
        <Text className="mb-6 text-sm text-gray-500">
          {t('leaveManagement.approvalDescription')}
        </Text>

        <div className="flex flex-col gap-4">
          {LEAVE_TYPE_KEYS.map((leaveType) => (
            <div
              key={leaveType.field}
              className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-0 p-4"
            >
              <div>
                <Text className="font-medium text-gray-900">
                  {t(leaveType.labelKey)}
                </Text>
                <Text className="mt-0.5 text-sm text-gray-500">
                  {t(leaveType.descKey)}
                </Text>
              </div>
              <Controller
                name={leaveType.field}
                control={control}
                render={({ field: { onChange, value } }) => (
                  <SwitchComponent
                    isSelected={value as boolean}
                    onChange={onChange}
                  />
                )}
              />
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-3">
          <Text className="text-sm text-blue-700">
            {t('leaveManagement.hint')}
          </Text>
        </div>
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

      {/* Legal Document URLs Section */}
      <Title as="h4" className="mb-4 mt-8 text-base font-semibold">
        {t('legalUrls.title')}
      </Title>
      <p className="mb-4 text-sm text-gray-500">{t('legalUrls.description')}</p>
      <div className="grid gap-6 md:grid-cols-1">
        <Controller
          name="privacy_policy_url"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.privacyPolicyUrl')}
              placeholder={t('placeholders.privacyPolicyUrl')}
              error={errors.privacy_policy_url?.message}
            />
          )}
        />
        <Controller
          name="terms_of_service_url"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.termsOfServiceUrl')}
              placeholder={t('placeholders.termsOfServiceUrl')}
              error={errors.terms_of_service_url?.message}
            />
          )}
        />
        <Controller
          name="imprint_url"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              color="primary"
              label={t('fields.imprintUrl')}
              placeholder={t('placeholders.imprintUrl')}
              error={errors.imprint_url?.message}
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
                    disabled={uploadLogoMutation.isPending || !canUpdate}
                    isLoading={uploadLogoMutation.isPending}
                  >
                    {!uploadLogoMutation.isPending && (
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
                  disabled={deleteLogoMutation.isPending || !canUpdate}
                  isLoading={deleteLogoMutation.isPending}
                >
                  {!deleteLogoMutation.isPending && (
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
              (uploadLogoMutation.isPending || !canUpdate) &&
                'cursor-not-allowed opacity-60'
            )}
          >
            <input {...getInputProps()} />
            {uploadLogoMutation.isPending ? (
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

  const renderAdk = () => (
    <>
      <Title as="h3" className="mb-4 text-lg font-semibold">
        {t('adk.title')}
      </Title>

      <div className="rounded-lg border border-gray-200 bg-gray-50 p-6">
        <Text className="mb-6 text-sm text-gray-500">
          {t('adk.description')}
        </Text>

        <div className="flex flex-col gap-4">
          {/* ADK Enabled */}
          <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-0 p-4">
            <div>
              <Text className="font-medium text-gray-900">
                {t('adk.enabled')}
              </Text>
              <Text className="mt-0.5 text-sm text-gray-500">
                {t('adk.enabledDescription')}
              </Text>
            </div>
            <Controller
              name="adk_enabled"
              control={control}
              render={({ field: { onChange, value } }) => (
                <SwitchComponent
                  isSelected={value as boolean}
                  onChange={onChange}
                />
              )}
            />
          </div>

          {/* Student Notes Visible */}
          <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-0 p-4">
            <div>
              <Text className="font-medium text-gray-900">
                {t('adk.studentNotesVisible')}
              </Text>
              <Text className="mt-0.5 text-sm text-gray-500">
                {t('adk.studentNotesVisibleDescription')}
              </Text>
            </div>
            <Controller
              name="adk_student_notes_visible"
              control={control}
              render={({ field: { onChange, value } }) => (
                <SwitchComponent
                  isSelected={value as boolean}
                  onChange={onChange}
                />
              )}
            />
          </div>

          {/* Prompt After Completion */}
          <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-0 p-4">
            <div>
              <Text className="font-medium text-gray-900">
                {t('adk.promptAfterCompletion')}
              </Text>
              <Text className="mt-0.5 text-sm text-gray-500">
                {t('adk.promptAfterCompletionDescription')}
              </Text>
            </div>
            <Controller
              name="adk_prompt_after_completion"
              control={control}
              render={({ field: { onChange, value } }) => (
                <SwitchComponent
                  isSelected={value as boolean}
                  onChange={onChange}
                />
              )}
            />
          </div>
        </div>
      </div>
    </>
  );

  const getTabContent = () => {
    switch (selectedTab) {
      case 'basic':
        return renderBasicInfo();
      case 'openingHours':
        return renderOpeningHours();
      case 'scheduling':
        return renderScheduling();
      case 'leaveManagement':
        return renderLeaveManagement();
      case 'address':
        return renderAddress();
      case 'legal':
        return renderLegal();
      case 'social':
        return renderSocialMedia();
      case 'branding':
        return renderBranding();
      case 'payments':
        return <StripeSettingsTab />;
      case 'adk':
        return renderAdk();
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
        <div className="flex flex-col gap-6">
          {/* Horizontal Tab List - Top */}
          <div className="w-full">
            <div className="flex flex-row gap-1 overflow-x-auto rounded-xl bg-gray-100 p-1">
              {tabs.map((tab) => (
                <motion.button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  className={cn(
                    'relative flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-medium leading-5 outline-none transition-colors',
                    selectedTab === tab.id
                      ? 'text-white'
                      : 'text-gray-600 hover:text-gray-900'
                  )}
                  whileHover={{ scale: selectedTab === tab.id ? 1 : 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                >
                  {selectedTab === tab.id && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 rounded-lg bg-primary shadow-md"
                      transition={{
                        type: 'spring',
                        bounce: 0.2,
                        duration: 0.5,
                      }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    <tab.icon className="h-4 w-4 shrink-0" />
                    <span>{tab.name}</span>
                  </span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Tab Content - Below */}
          <div className="w-full min-w-0">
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
        </div>

        {/* Action Buttons at Bottom - Hide for Payments tab (has its own buttons) */}
        {selectedTab !== 'payments' && (
          <div className="mt-8 flex items-center justify-end gap-4 border-t border-gray-200 pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={handleResetForm}
              disabled={
                !isDirty ||
                updateMutation.isPending ||
                isSubmitting ||
                !canUpdate
              }
            >
              {tForms('buttons.reset')}
            </Button>
            <Button
              type="submit"
              isLoading={updateMutation.isPending || isSubmitting}
              disabled={
                !isDirty || Object.keys(errors).length > 0 || !canUpdate
              }
              color="primary"
            >
              {tForms('buttons.save')}
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}
