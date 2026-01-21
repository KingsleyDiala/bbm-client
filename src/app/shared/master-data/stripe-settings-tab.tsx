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
} from 'react-icons/pi';
import SwitchComponent from '@/components/ui/switch-component';
import { useTranslations } from 'next-intl';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { QUERY_KEYS } from '@/config/query-config';

/**
 * Stripe Settings Tab Component
 * Allows admins to configure Stripe payment settings
 */
export default function StripeSettingsTab() {
  const t = useTranslations('companySettings');
  const tForms = useTranslations('forms');
  const queryClient = useQueryClient();
  const { canUpdate } = useEntityPermissions('companySettings');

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
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        t('messages.saveError');
      toast.error(errorMessage);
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
        <Text className="text-sm text-gray-500">
          {t('stripe.description')}
        </Text>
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
                onChange={onChange}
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
                onChange={onChange}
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
              {process.env.NEXT_PUBLIC_API_URL || 'https://api.bafahrschule.de'}/api/stripe/webhooks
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

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-4 border-t border-gray-200 pt-6">
        <Button
          type="button"
          variant="outline"
          onClick={handleResetForm}
          disabled={!isDirty || updateMutation.isPending || isSubmitting || !canUpdate}
        >
          {tForms('buttons.reset')}
        </Button>
        <Button
          type="button"
          onClick={onFormSubmit}
          isLoading={updateMutation.isPending || isSubmitting}
          disabled={Object.keys(errors).length > 0 || !canUpdate}
          color="primary"
        >
          {tForms('buttons.save')}
        </Button>
      </div>
    </div>
  );
}
