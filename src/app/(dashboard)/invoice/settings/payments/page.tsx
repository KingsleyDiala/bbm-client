'use client';

import { useTranslations } from 'next-intl';
import { useForm, Controller } from 'react-hook-form';
import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Password } from '@/components/ui/password';
import SwitchComponent from '@/components/ui/switch-component';
import { Title } from '@/components/ui/text';
import { Badge } from 'rizzui';
import {
  usePaymentSettings,
  useUpdatePaymentSettings,
  useTestStripeConnection,
} from '@/hooks/api/use-branding';
import { PiArrowLeftBold, PiCheckCircleBold } from 'react-icons/pi';
import Link from 'next/link';

interface PaymentFormData {
  stripe_enabled: boolean;
  stripe_publishable_key: string;
  stripe_secret_key: string;
  stripe_webhook_secret: string;
  paypal_enabled: boolean;
  paypal_client_id: string;
  paypal_secret: string;
  paypal_mode: 'sandbox' | 'live';
  bank_transfer_enabled: boolean;
  payment_link_expiry_hours: number;
}

export default function PaymentSettingsPage() {
  const t = useTranslations('standalone-invoice');
  const { data: settings } = usePaymentSettings();
  const updateSettings = useUpdatePaymentSettings();
  const testStripe = useTestStripeConnection();

  const {
    control,
    handleSubmit,
    watch,
    formState: { isDirty },
  } = useForm<PaymentFormData>({
    defaultValues: {
      stripe_enabled: settings?.stripe_enabled || false,
      stripe_publishable_key: settings?.stripe_publishable_key || '',
      stripe_secret_key: '',
      stripe_webhook_secret: '',
      paypal_enabled: settings?.paypal_enabled || false,
      paypal_client_id: settings?.paypal_client_id || '',
      paypal_secret: '',
      paypal_mode: (settings?.paypal_mode as 'sandbox' | 'live') || 'sandbox',
      bank_transfer_enabled: settings?.bank_transfer_enabled ?? true,
      payment_link_expiry_hours: settings?.payment_link_expiry_hours || 24,
    },
    values: {
      stripe_enabled: settings?.stripe_enabled || false,
      stripe_publishable_key: settings?.stripe_publishable_key || '',
      stripe_secret_key: '',
      stripe_webhook_secret: '',
      paypal_enabled: settings?.paypal_enabled || false,
      paypal_client_id: settings?.paypal_client_id || '',
      paypal_secret: '',
      paypal_mode: (settings?.paypal_mode as 'sandbox' | 'live') || 'sandbox',
      bank_transfer_enabled: settings?.bank_transfer_enabled ?? true,
      payment_link_expiry_hours: settings?.payment_link_expiry_hours || 24,
    },
  });

  const stripeEnabled = watch('stripe_enabled');

  const pageHeader = {
    title: t('payments.title'),
    breadcrumb: [
      { href: routes.eCommerce.dashboard, name: t('breadcrumb.home') },
      { href: routes.invoice.home, name: t('title') },
      { href: `${routes.invoice.home}/settings`, name: t('settings.title') },
      { name: t('payments.title') },
    ],
  };

  const onSubmit = async (data: PaymentFormData) => {
    const payload: Record<string, unknown> = {
      stripe_enabled: data.stripe_enabled,
      bank_transfer_enabled: data.bank_transfer_enabled,
      payment_link_expiry_hours: data.payment_link_expiry_hours,
    };

    if (data.stripe_publishable_key) {
      payload.stripe_publishable_key = data.stripe_publishable_key;
    }
    if (data.stripe_secret_key) {
      payload.stripe_secret_key = data.stripe_secret_key;
    }
    if (data.stripe_webhook_secret) {
      payload.stripe_webhook_secret = data.stripe_webhook_secret;
    }

    await updateSettings.mutateAsync(payload as any);
  };

  return (
    <>
      <Link
        href={routes.invoice.settings}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 transition-colors hover:text-gray-900"
      >
        <PiArrowLeftBold className="h-4 w-4" />
        {t('settings.title')}
      </Link>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Stripe Section */}
        <div className="rounded-lg border border-gray-200 bg-gray-0 p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Title as="h3" className="text-lg font-semibold">
                {t('payments.stripe.title')}
              </Title>
              {settings?.has_stripe_secret && (
                <span className="flex items-center gap-1 text-xs text-green-600">
                  <PiCheckCircleBold className="h-4 w-4" />
                  {t('configured')}
                </span>
              )}
            </div>
            <Controller
              name="stripe_enabled"
              control={control}
              render={({ field }) => (
                <SwitchComponent
                  isSelected={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>

          {stripeEnabled && (
            <div className="space-y-4">
              <Controller
                name="stripe_publishable_key"
                control={control}
                render={({ field }) => (
                  <Input
                    color="primary"
                    label={t('payments.stripe.publishableKey')}
                    placeholder="pk_live_..."
                    {...field}
                  />
                )}
              />
              <Controller
                name="stripe_secret_key"
                control={control}
                render={({ field }) => (
                  <Password
                    color="primary"
                    label={t('payments.stripe.secretKey')}
                    placeholder={
                      settings?.has_stripe_secret
                        ? '••••••••••••••••'
                        : 'sk_live_...'
                    }
                    {...field}
                  />
                )}
              />
              <Controller
                name="stripe_webhook_secret"
                control={control}
                render={({ field }) => (
                  <Password
                    color="primary"
                    label={t('payments.stripe.webhookSecret')}
                    helperText={t('payments.stripe.webhookSecretHelper', { url: process.env.NEXT_PUBLIC_API_URL || 'https://your-api-domain.com' })}
                    placeholder={
                      settings?.has_stripe_webhook_secret
                        ? '••••••••••••••••'
                        : 'whsec_...'
                    }
                    {...field}
                  />
                )}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => testStripe.mutate({ stripeSecretKey: watch('stripe_secret_key') })}
                isLoading={testStripe.isPending}
              >
                {t('payments.stripe.testConnection')}
              </Button>
            </div>
          )}
        </div>

        {/* PayPal Section — Coming Soon */}
        <div className="rounded-lg border border-gray-200 bg-gray-0 p-6 opacity-60">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Title as="h3" className="text-lg font-semibold">
                {t('payments.paypal.title')}
              </Title>
              <Badge variant="flat" color="warning">
                {t('comingSoon')}
              </Badge>
            </div>
            <SwitchComponent isSelected={false} onChange={() => {}} disabled />
          </div>
        </div>

        {/* Bank Transfer Section */}
        <div className="rounded-lg border border-gray-200 bg-gray-0 p-6">
          <div className="flex items-center justify-between">
            <Title as="h3" className="text-lg font-semibold">
              {t('payments.bankTransfer.title')}
            </Title>
            <Controller
              name="bank_transfer_enabled"
              control={control}
              render={({ field }) => (
                <SwitchComponent
                  isSelected={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
        </div>

        {/* Payment Link Expiry */}
        <div className="rounded-lg border border-gray-200 bg-gray-0 p-6">
          <Controller
            name="payment_link_expiry_hours"
            control={control}
            render={({ field }) => (
              <Input
                color="primary"
                type="number"
                label={t('payments.linkExpiry')}
                helperText={t('payments.linkExpiryHelper')}
                min={1}
                max={24}
                {...field}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  field.onChange(Math.min(val || 1, 24));
                }}
              />
            )}
          />
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <Button
            color="primary"
            type="submit"
            isLoading={updateSettings.isPending}
            disabled={!isDirty}
          >
            {t('save')}
          </Button>
        </div>
      </form>
    </>
  );
}
