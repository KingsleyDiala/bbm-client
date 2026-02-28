'use client';

import { useEffect, useMemo, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createStripeSettingsSchema,
  stripeSettingsDefaultValues,
  type StripeSettingsFormData,
} from './stripe-settings-schema';
import toast from 'react-hot-toast';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Title, Text } from '@/components/ui/text';
import { Loader } from '@/components/ui/loader';
import {
  stripeSettingsData,
  type TStripeSettingsUpdate,
} from '@/data/api/helper/stripe/stripe-settings';
import {
  PiCreditCardBold,
  PiDeviceMobileBold,
  PiKeyBold,
  PiLinkBold,
  PiCheckCircleBold,
  PiInfoBold,
  PiMoneyBold,
} from 'react-icons/pi';
import SwitchComponent from '@/components/ui/switch-component';
import { useTranslations } from 'next-intl';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { QUERY_KEYS } from '@/config/query-config';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

/**
 * Stripe Settings Tab Component
 * Allows admins to configure Stripe payment settings
 */
export default function StripeSettingsTab() {
  const t = useTranslations('companySettings');
  const tForms = useTranslations('forms');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { canUpdate } = useEntityPermissions('companySettings');
  const { showError } = useFeedbackModal();

  // Validation schema with translated messages
  const stripeSettingsSchema = useMemo(
    () => createStripeSettingsSchema(t),
    [t]
  );

  // Fetch Stripe settings
  const {
    data: settings,
    isLoading,
    error,
  } = useQuery({
    queryKey: [QUERY_KEYS.STRIPE_SETTINGS],
    queryFn: async () => {
      const response = await stripeSettingsData.get();
      return response.data?.data;
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async (data: TStripeSettingsUpdate) => {
      const response = await stripeSettingsData.update(data);
      return response.data;
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.STRIPE_SETTINGS] });
      toast.success(response.message || t('messages.saved'));
    },
    onError: (err: unknown) => {
      const errorMessage =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || t('messages.saveError');
      showError(errorMessage, { title: tCommon('error') });
    },
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<StripeSettingsFormData>({
    resolver: zodResolver(stripeSettingsSchema),
    defaultValues: stripeSettingsDefaultValues,
    mode: 'onChange',
  });

  // Helper function to transform settings into form values
  const getFormValuesFromSettings = useCallback(
    (settingsData: typeof settings): StripeSettingsFormData => ({
      enabled: settingsData?.enabled ?? false,
      testMode: settingsData?.testMode ?? true,
      publishableKey: settingsData?.publishableKey || '',
      secretKey: '', // Never pre-filled for security
      webhookSecret: '', // Never pre-filled for security
      terminalLocationId: settingsData?.terminalLocationId || '',
      feeAbsorbedBy: settingsData?.feeAbsorbedBy ?? 'company',
      // Payment method toggles
      applePayEnabled: settingsData?.applePayEnabled ?? true,
      googlePayEnabled: settingsData?.googlePayEnabled ?? true,
      cardEnabled: settingsData?.cardEnabled ?? true,
      sepaEnabled: settingsData?.sepaEnabled ?? true,
      klarnaEnabled: settingsData?.klarnaEnabled ?? true,
      paypalEnabled: settingsData?.paypalEnabled ?? true,
    }),
    []
  );

  // Reset form when settings load
  useEffect(() => {
    if (settings) {
      reset(getFormValuesFromSettings(settings));
    }
  }, [settings, reset, getFormValuesFromSettings]);

  const onSubmit = (data: StripeSettingsFormData) => {
    // Build update payload - only include fields that have values or changed
    const updateData: TStripeSettingsUpdate = {};

    // Always include boolean toggles
    updateData.enabled = data.enabled;
    updateData.testMode = data.testMode;

    // Always include fee display mode
    updateData.feeAbsorbedBy = data.feeAbsorbedBy;

    // Include string fields only if they have values
    if (data.publishableKey) {
      updateData.publishableKey = data.publishableKey;
    }
    if (data.secretKey) {
      updateData.secretKey = data.secretKey;
    }
    if (data.webhookSecret) {
      updateData.webhookSecret = data.webhookSecret;
    }
    if (data.terminalLocationId) {
      updateData.terminalLocationId = data.terminalLocationId;
    }

    // Payment method toggles
    updateData.applePayEnabled = data.applePayEnabled;
    updateData.googlePayEnabled = data.googlePayEnabled;
    updateData.cardEnabled = data.cardEnabled;
    updateData.sepaEnabled = data.sepaEnabled;
    updateData.klarnaEnabled = data.klarnaEnabled;
    updateData.paypalEnabled = data.paypalEnabled;

    updateMutation.mutate(updateData);
  };

  const handleResetForm = () => {
    if (settings) {
      reset(getFormValuesFromSettings(settings));
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader size="xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Text className="text-red-500">{t('messages.loadError')}</Text>
      </div>
    );
  }

  // Handle form submission via button click (not form submit to avoid nested forms)
  const onFormSubmit = () => {
    handleSubmit(onSubmit)();
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <Title as="h3" className="mb-2 text-lg font-semibold">
          {t('stripe.title')}
        </Title>
        <Text className="text-sm text-gray-500">{t('stripe.description')}</Text>
      </div>

      {/* Enable/Disable Stripe */}
      <div className="space-y-4">
        <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <PiCreditCardBold className="h-5 w-5 text-primary" />
            </div>
            <div>
              <Text className="font-medium text-gray-900">
                {t('stripe.enabled')}
              </Text>
              <Text className="text-sm text-gray-500">
                {t('stripe.enabledDescription')}
              </Text>
            </div>
          </div>
          <Controller
            name="enabled"
            control={control}
            render={({ field: { onChange, value } }) => (
              <SwitchComponent
                isSelected={value}
                onValueChange={onChange}
                isDisabled={!canUpdate}
              />
            )}
          />
        </div>

        {/* Test Mode Toggle */}
        <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
              <PiInfoBold className="h-5 w-5 text-amber-500" />
            </div>
            <div>
              <Text className="font-medium text-gray-900">
                {t('stripe.testMode')}
              </Text>
              <Text className="text-sm text-gray-500">
                {t('stripe.testModeDescription')}
              </Text>
            </div>
          </div>
          <Controller
            name="testMode"
            control={control}
            render={({ field: { onChange, value } }) => (
              <SwitchComponent
                isSelected={value}
                onValueChange={onChange}
                isDisabled={!canUpdate}
              />
            )}
          />
        </div>
      </div>

      {/* API Keys Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <PiKeyBold className="h-5 w-5 text-gray-500" />
          <Title as="h4" className="text-base font-medium">
            {t('stripe.apiKeys')}
          </Title>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {/* Publishable Key */}
          <Controller
            name="publishableKey"
            control={control}
            render={({ field }) => (
              <div className="space-y-1">
                <Input
                  {...field}
                  color="primary"
                  label={t('stripe.publishableKey')}
                  placeholder={t('stripe.publishableKeyPlaceholder')}
                  error={errors.publishableKey?.message}
                  disabled={!canUpdate}
                />
                {settings?.publishableKey && (
                  <div className="flex items-center gap-1 text-xs text-green-600">
                    <PiCheckCircleBold className="h-3 w-3" />
                    <span>{t('stripe.secretKeyConfigured')}</span>
                  </div>
                )}
              </div>
            )}
          />

          {/* Secret Key */}
          <Controller
            name="secretKey"
            control={control}
            render={({ field }) => (
              <div className="space-y-1">
                <Input
                  {...field}
                  color="primary"
                  label={t('stripe.secretKey')}
                  placeholder={t('stripe.secretKeyPlaceholder')}
                  error={errors.secretKey?.message}
                  disabled={!canUpdate}
                />
                {settings?.hasSecretKey && (
                  <div className="flex items-center gap-1 text-xs text-green-600">
                    <PiCheckCircleBold className="h-3 w-3" />
                    <span>{t('stripe.secretKeyConfigured')}</span>
                  </div>
                )}
                <Text className="text-xs text-gray-500">
                  {t('stripe.secretKeyHint')}
                </Text>
              </div>
            )}
          />
        </div>
      </div>

      {/* Webhook Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <PiLinkBold className="h-5 w-5 text-gray-500" />
          <Title as="h4" className="text-base font-medium">
            {t('stripe.webhook')}
          </Title>
        </div>

        <Controller
          name="webhookSecret"
          control={control}
          render={({ field }) => (
            <div className="space-y-1">
              <Input
                {...field}
                color="primary"
                label={t('stripe.webhookSecret')}
                placeholder={t('stripe.webhookSecretPlaceholder')}
                error={errors.webhookSecret?.message}
                disabled={!canUpdate}
              />
              {settings?.hasWebhookSecret && (
                <div className="flex items-center gap-1 text-xs text-green-600">
                  <PiCheckCircleBold className="h-3 w-3" />
                  <span>{t('stripe.secretKeyConfigured')}</span>
                </div>
              )}
              <Text className="text-xs text-gray-500">
                {t('stripe.webhookSecretHint')}
              </Text>
            </div>
          )}
        />

        {/* Webhook URL Info */}
        <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4">
          <PiInfoBold className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-600" />
          <div>
            <Text className="font-medium text-blue-900">
              {t('stripe.webhookUrl')}
            </Text>
            <code className="mt-1 block rounded bg-blue-100 px-2 py-1 text-sm text-blue-800">
              {process.env.NEXT_PUBLIC_API_URL || 'https://api.bafahrschule.de'}
              /api/stripe/webhooks
            </code>
            <Text className="mt-2 text-xs text-blue-700">
              {t('stripe.webhookUrlHint')}
            </Text>
          </div>
        </div>
      </div>

      {/* Terminal Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <PiDeviceMobileBold className="h-5 w-5 text-gray-500" />
          <Title as="h4" className="text-base font-medium">
            {t('stripe.terminal')}
          </Title>
        </div>

        <Controller
          name="terminalLocationId"
          control={control}
          render={({ field }) => (
            <div className="space-y-1">
              <Input
                {...field}
                color="primary"
                label={t('stripe.terminalLocationId')}
                placeholder={t('stripe.terminalLocationIdPlaceholder')}
                error={errors.terminalLocationId?.message}
                disabled={!canUpdate}
              />
              {settings?.terminalLocationId && (
                <div className="flex items-center gap-1 text-xs text-green-600">
                  <PiCheckCircleBold className="h-3 w-3" />
                  <span>{t('stripe.secretKeyConfigured')}</span>
                </div>
              )}
              <Text className="text-xs text-gray-500">
                {t('stripe.terminalLocationIdHint')}
              </Text>
            </div>
          )}
        />
      </div>

      {/* Fee Absorption Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <PiMoneyBold className="h-5 w-5 text-gray-500" />
          <Title as="h4" className="text-base font-medium">
            {t('stripe.feeAbsorption')}
          </Title>
        </div>

        <Controller
          name="feeAbsorbedBy"
          control={control}
          render={({ field }) => (
            <div className="grid gap-3 sm:grid-cols-2">
              {/* Company Absorbs Option */}
              <button
                type="button"
                onClick={() => canUpdate && field.onChange('company')}
                disabled={!canUpdate}
                className={`relative flex flex-col rounded-xl border-2 p-4 text-left transition-all ${
                  field.value === 'company'
                    ? 'border-primary bg-primary/5 ring-1 ring-primary/20'
                    : 'border-gray-200 bg-gray-0 hover:border-gray-300 hover:bg-gray-50'
                } ${
                  !canUpdate
                    ? 'cursor-not-allowed opacity-60'
                    : 'cursor-pointer'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      field.value === 'company'
                        ? 'border-primary bg-primary'
                        : 'border-gray-300 bg-gray-0'
                    }`}
                  >
                    {field.value === 'company' && (
                      <PiCheckCircleBold className="h-3 w-3 text-gray-0" />
                    )}
                  </div>
                  <div className="flex-1 space-y-1">
                    <Text className="font-semibold text-gray-900">
                      {t('stripe.feeAbsorptionCompany')}
                    </Text>
                    <Text className="text-sm text-gray-500">
                      {t('stripe.feeAbsorptionCompanyDesc')}
                    </Text>
                  </div>
                </div>
              </button>

              {/* Student Absorbs Option */}
              <button
                type="button"
                onClick={() => canUpdate && field.onChange('student')}
                disabled={!canUpdate}
                className={`relative flex flex-col rounded-xl border-2 p-4 text-left transition-all ${
                  field.value === 'student'
                    ? 'border-primary bg-primary/5 ring-1 ring-primary/20'
                    : 'border-gray-200 bg-gray-0 hover:border-gray-300 hover:bg-gray-50'
                } ${
                  !canUpdate
                    ? 'cursor-not-allowed opacity-60'
                    : 'cursor-pointer'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      field.value === 'student'
                        ? 'border-primary bg-primary'
                        : 'border-gray-300 bg-gray-0'
                    }`}
                  >
                    {field.value === 'student' && (
                      <PiCheckCircleBold className="h-3 w-3 text-gray-0" />
                    )}
                  </div>
                  <div className="flex-1 space-y-1">
                    <Text className="font-semibold text-gray-900">
                      {t('stripe.feeAbsorptionStudent')}
                    </Text>
                    <Text className="text-sm text-gray-500">
                      {t('stripe.feeAbsorptionStudentDesc')}
                    </Text>
                  </div>
                </div>
              </button>
            </div>
          )}
        />

        {/* Info about fee absorption */}
        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <PiInfoBold className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600" />
          <div>
            <Text className="text-sm text-amber-800">
              {t('stripe.feeAbsorptionHint')}
            </Text>
          </div>
        </div>
      </div>

      {/* Payment Methods Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <PiCreditCardBold className="h-5 w-5 text-gray-500" />
          <Title as="h4" className="text-base font-medium">
            {t('stripe.paymentMethods')}
          </Title>
        </div>

        <Text className="text-sm text-gray-500">
          {t('stripe.paymentMethodsDescription')}
        </Text>

        {/* Payment Method Cards */}
        <div className="grid gap-3 sm:grid-cols-2">
          {/* Apple Pay */}
          <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-900">
                <svg
                  className="h-5 w-5 text-gray-0"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                </svg>
              </div>
              <div>
                <Text className="font-medium text-gray-900">Apple Pay</Text>
                <Text className="text-xs text-gray-500">~1,5% + €0,25</Text>
              </div>
            </div>
            <Controller
              name="applePayEnabled"
              control={control}
              render={({ field: { onChange, value } }) => (
                <SwitchComponent
                  isSelected={value}
                  onValueChange={onChange}
                  isDisabled={!canUpdate}
                />
              )}
            />
          </div>

          {/* Google Pay */}
          <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-gray-0">
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              </div>
              <div>
                <Text className="font-medium text-gray-900">Google Pay</Text>
                <Text className="text-xs text-gray-500">~1,5% + €0,25</Text>
              </div>
            </div>
            <Controller
              name="googlePayEnabled"
              control={control}
              render={({ field: { onChange, value } }) => (
                <SwitchComponent
                  isSelected={value}
                  onValueChange={onChange}
                  isDisabled={!canUpdate}
                />
              )}
            />
          </div>

          {/* Credit/Debit Cards */}
          <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                <PiCreditCardBold className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <Text className="font-medium text-gray-900">
                  {t('stripe.cardPayments')}
                </Text>
                <Text className="text-xs text-gray-500">~1,5% + €0,25</Text>
              </div>
            </div>
            <Controller
              name="cardEnabled"
              control={control}
              render={({ field: { onChange, value } }) => (
                <SwitchComponent
                  isSelected={value}
                  onValueChange={onChange}
                  isDisabled={!canUpdate}
                />
              )}
            />
          </div>

          {/* SEPA Direct Debit */}
          <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
                <svg
                  className="h-5 w-5 text-green-600"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="2" y="5" width="20" height="14" rx="2" />
                  <line x1="2" y1="10" x2="22" y2="10" />
                </svg>
              </div>
              <div>
                <Text className="font-medium text-gray-900">
                  SEPA Lastschrift
                </Text>
                <Text className="text-xs text-gray-500">
                  ~0,35% + €0,25 (max €5)
                </Text>
              </div>
            </div>
            <Controller
              name="sepaEnabled"
              control={control}
              render={({ field: { onChange, value } }) => (
                <SwitchComponent
                  isSelected={value}
                  onValueChange={onChange}
                  isDisabled={!canUpdate}
                />
              )}
            />
          </div>

          {/* Klarna/Online Banking */}
          <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-pink-500/10">
                <svg
                  className="h-5 w-5 text-pink-600"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M3 21h18M3 10h18M3 7l9-4 9 4M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3" />
                </svg>
              </div>
              <div>
                <Text className="font-medium text-gray-900">
                  Klarna / Online-Banking
                </Text>
                <Text className="text-xs text-gray-500">~1,4% + €0,25</Text>
              </div>
            </div>
            <Controller
              name="klarnaEnabled"
              control={control}
              render={({ field: { onChange, value } }) => (
                <SwitchComponent
                  isSelected={value}
                  onValueChange={onChange}
                  isDisabled={!canUpdate}
                />
              )}
            />
          </div>

          {/* PayPal */}
          <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#003087]/10">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944 3.72a.771.771 0 0 1 .76-.646h5.918c2.593 0 4.597.782 5.455 2.303.851 1.508.579 3.464-.772 5.536-1.507 2.31-4.138 3.635-7.217 3.635H7.076v6.789z"
                    fill="#003087"
                  />
                  <path
                    d="M19.722 7.648c-.206 1.064-.574 1.992-1.097 2.786-1.507 2.31-4.138 3.635-7.217 3.635H9.396l-1.319 8.006h3.255a.641.641 0 0 0 .633-.549l.027-.138.5-3.163.032-.176a.641.641 0 0 1 .633-.549h.399c2.586 0 4.609-.782 5.201-3.043.247-.946.119-1.735-.35-2.29a1.902 1.902 0 0 0-.685-.519z"
                    fill="#0070E0"
                  />
                  <path
                    d="M18.632 7.173a5.085 5.085 0 0 0-.627-.116 7.97 7.97 0 0 0-1.266-.092h-4.134a.64.64 0 0 0-.633.549l-.88 5.558-.025.165a.771.771 0 0 1 .76-.646h1.581c3.079 0 5.71-1.325 7.217-3.635.447-.685.766-1.437.975-2.246a4.186 4.186 0 0 0-2.968-.537z"
                    fill="#003087"
                  />
                </svg>
              </div>
              <div>
                <Text className="font-medium text-gray-900">PayPal</Text>
                <Text className="text-xs text-gray-500">~3,4% + €0,35</Text>
              </div>
            </div>
            <Controller
              name="paypalEnabled"
              control={control}
              render={({ field: { onChange, value } }) => (
                <SwitchComponent
                  isSelected={value}
                  onValueChange={onChange}
                  isDisabled={!canUpdate}
                />
              )}
            />
          </div>
        </div>

        {/* Info about payment methods */}
        <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4">
          <PiInfoBold className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-600" />
          <div>
            <Text className="text-sm text-blue-800">
              {t('stripe.paymentMethodsHint')}
            </Text>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-4 border-t border-gray-200 pt-6">
        <Button
          type="button"
          variant="outline"
          onClick={handleResetForm}
          disabled={
            !isDirty || updateMutation.isPending || isSubmitting || !canUpdate
          }
        >
          {tForms('buttons.reset')}
        </Button>
        <Button
          type="button"
          onClick={onFormSubmit}
          isLoading={updateMutation.isPending || isSubmitting}
          disabled={!isDirty || Object.keys(errors).length > 0 || !canUpdate}
          color="primary"
        >
          {tForms('buttons.save')}
        </Button>
      </div>
    </div>
  );
}
