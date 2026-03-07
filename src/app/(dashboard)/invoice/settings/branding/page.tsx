'use client';

import { useState, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { useForm, Controller } from 'react-hook-form';
import { AxiosError } from 'axios';
import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Text, Title } from '@/components/ui/text';
import {
  useBranding,
  useUpdateBranding,
  useUploadLogo,
  useRemoveLogo,
} from '@/hooks/api/use-branding';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { DEFAULT_BRANDING } from '@/data/api/helper/standalone/branding-data';
import { PiArrowLeftBold, PiUploadBold, PiTrashBold, PiWarningBold } from 'react-icons/pi';
import Link from 'next/link';
import cn from '@/utils/class-names';
import { Input } from '@/components/ui/input';
import SwitchComponent from '@/components/ui/switch-component';

interface BrandingFormData {
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  invoice_header_text: string;
  invoice_footer_text: string;
  invoice_terms_text: string;
  invoice_payment_instructions: string;
  email_signature: string;
  email_override_enabled: boolean;
  email_override_address: string;
}

export default function BrandingSettingsPage() {
  const t = useTranslations('standalone-invoice');
  const tForms = useTranslations('forms');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const { showSuccess, showError } = useFeedbackModal();

  const { data: branding } = useBranding();
  const updateBranding = useUpdateBranding();
  const uploadLogo = useUploadLogo();
  const removeLogo = useRemoveLogo();

  const {
    control,
    handleSubmit,
    watch,
    formState: { isDirty },
  } = useForm<BrandingFormData>({
    defaultValues: {
      primary_color: branding?.primary_color || DEFAULT_BRANDING.primary_color,
      secondary_color:
        branding?.secondary_color || DEFAULT_BRANDING.secondary_color,
      accent_color: branding?.accent_color || DEFAULT_BRANDING.accent_color,
      invoice_header_text: branding?.invoice_header_text || '',
      invoice_footer_text: branding?.invoice_footer_text || '',
      invoice_terms_text: branding?.invoice_terms_text || '',
      invoice_payment_instructions:
        branding?.invoice_payment_instructions || '',
      email_signature: branding?.email_signature || '',
      email_override_enabled: branding?.email_override_enabled || false,
      email_override_address: branding?.email_override_address || '',
    },
    values: {
      primary_color: branding?.primary_color || DEFAULT_BRANDING.primary_color,
      secondary_color:
        branding?.secondary_color || DEFAULT_BRANDING.secondary_color,
      accent_color: branding?.accent_color || DEFAULT_BRANDING.accent_color,
      invoice_header_text: branding?.invoice_header_text || '',
      invoice_footer_text: branding?.invoice_footer_text || '',
      invoice_terms_text: branding?.invoice_terms_text || '',
      invoice_payment_instructions:
        branding?.invoice_payment_instructions || '',
      email_signature: branding?.email_signature || '',
      email_override_enabled: branding?.email_override_enabled || false,
      email_override_address: branding?.email_override_address || '',
    },
  });

  const emailOverrideEnabled = watch('email_override_enabled');
  const emailOverrideAddress = watch('email_override_address');

  const pageHeader = {
    title: t('branding.title'),
    breadcrumb: [
      { href: routes.eCommerce.dashboard, name: t('breadcrumb.home') },
      { href: routes.invoice.home, name: t('title') },
      { href: `${routes.invoice.home}/settings`, name: t('settings.title') },
      { name: t('branding.title') },
    ],
  };

  const onSubmit = async (data: BrandingFormData) => {
    try {
      const response = await updateBranding.mutateAsync(data);
      showSuccess(response.message || t('branding.success.updated'), {
        title: t('branding.title'),
        primaryButtonText: tForms('close'),
      });
    } catch (error) {
      const errorMessage =
        error instanceof AxiosError
          ? error.response?.data?.message || t('branding.errors.updateFailed')
          : t('branding.errors.updateFailed');
      showError(errorMessage, {
        title: t('error'),
        primaryButtonText: tForms('close'),
      });
    }
  };

  const handleLogoUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => setPreviewUrl(e.target?.result as string);
    reader.readAsDataURL(file);

    try {
      const response = await uploadLogo.mutateAsync({ file });
      showSuccess(response.message || t('branding.success.logoUploaded'), {
        title: t('branding.logo'),
        primaryButtonText: tForms('close'),
      });
    } catch (error) {
      setPreviewUrl(null); // Clear preview on error
      const errorMessage =
        error instanceof AxiosError
          ? error.response?.data?.message ||
            t('branding.errors.logoUploadFailed')
          : t('branding.errors.logoUploadFailed');
      showError(errorMessage, {
        title: t('error'),
        primaryButtonText: tForms('close'),
      });
    }
  };

  const handleRemoveLogo = async () => {
    try {
      const response = await removeLogo.mutateAsync();
      setPreviewUrl(null);
      showSuccess(response.message || t('branding.success.logoRemoved'), {
        title: t('branding.logo'),
        primaryButtonText: tForms('close'),
      });
    } catch (error) {
      const errorMessage =
        error instanceof AxiosError
          ? error.response?.data?.message ||
            t('branding.errors.logoRemoveFailed')
          : t('branding.errors.logoRemoveFailed');
      showError(errorMessage, {
        title: t('error'),
        primaryButtonText: tForms('close'),
      });
    }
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
        {/* Logo Section */}
        <div className="rounded-lg border border-gray-200 bg-gray-0 p-6">
          <Title as="h3" className="mb-4 text-lg font-semibold">
            {t('branding.logo')}
          </Title>
          <div className="flex items-center gap-6">
            <div
              className={cn(
                'flex h-24 w-24 items-center justify-center rounded-lg border-2 border-dashed border-gray-300',
                'overflow-hidden bg-gray-50'
              )}
            >
              {previewUrl || branding?.logo_file ? (
                <img
                  src={previewUrl || `/api/files/${branding?.logo_file?.id}`}
                  alt="Logo"
                  className="h-full w-full object-contain"
                />
              ) : (
                <Text className="text-center text-xs text-gray-400">
                  {t('noLogo')}
                </Text>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/svg+xml,image/webp"
                onChange={handleLogoUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                isLoading={uploadLogo.isPending}
              >
                <PiUploadBold className="me-2 h-4 w-4" />
                {t('branding.uploadLogo')}
              </Button>
              {(previewUrl || branding?.logo_file) && (
                <Button
                  type="button"
                  variant="outline"
                  color="danger"
                  onClick={handleRemoveLogo}
                  isLoading={removeLogo.isPending}
                >
                  <PiTrashBold className="me-2 h-4 w-4" />
                  {t('branding.removeLogo')}
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Colors Section */}
        <div className="rounded-lg border border-gray-200 bg-gray-0 p-6">
          <Title as="h3" className="mb-4 text-lg font-semibold">
            {t('branding.colors')}
          </Title>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Controller
              name="primary_color"
              control={control}
              render={({ field }) => (
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={field.value}
                    onChange={field.onChange}
                    className="h-10 w-16 cursor-pointer rounded border border-gray-300"
                  />
                  <div>
                    <Text className="text-sm font-medium">
                      {t('branding.primaryColor')}
                    </Text>
                    <Text className="text-xs text-gray-500">{field.value}</Text>
                  </div>
                </div>
              )}
            />
            <Controller
              name="secondary_color"
              control={control}
              render={({ field }) => (
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={field.value}
                    onChange={field.onChange}
                    className="h-10 w-16 cursor-pointer rounded border border-gray-300"
                  />
                  <div>
                    <Text className="text-sm font-medium">
                      {t('branding.secondaryColor')}
                    </Text>
                    <Text className="text-xs text-gray-500">{field.value}</Text>
                  </div>
                </div>
              )}
            />
            <Controller
              name="accent_color"
              control={control}
              render={({ field }) => (
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={field.value}
                    onChange={field.onChange}
                    className="h-10 w-16 cursor-pointer rounded border border-gray-300"
                  />
                  <div>
                    <Text className="text-sm font-medium">
                      {t('branding.accentColor')}
                    </Text>
                    <Text className="text-xs text-gray-500">{field.value}</Text>
                  </div>
                </div>
              )}
            />
          </div>
        </div>

        {/* Invoice Customization Section */}
        <div className="rounded-lg border border-gray-200 bg-gray-0 p-6">
          <Title as="h3" className="mb-4 text-lg font-semibold">
            {t('branding.invoiceCustomization')}
          </Title>
          <div className="space-y-4">
            <Controller
              name="invoice_header_text"
              control={control}
              render={({ field }) => (
                <Textarea
                  label={t('branding.headerText')}
                  placeholder={t('placeholders.headerText')}
                  rows={2}
                  {...field}
                />
              )}
            />
            <Controller
              name="invoice_footer_text"
              control={control}
              render={({ field }) => (
                <Textarea
                  label={t('branding.footerText')}
                  placeholder={t('placeholders.footerText')}
                  rows={2}
                  {...field}
                />
              )}
            />
            <Controller
              name="invoice_terms_text"
              control={control}
              render={({ field }) => (
                <Textarea
                  label={t('branding.termsText')}
                  placeholder={t('placeholders.termsText')}
                  rows={3}
                  {...field}
                />
              )}
            />
            <Controller
              name="invoice_payment_instructions"
              control={control}
              render={({ field }) => (
                <Textarea
                  label={t('branding.paymentInstructions')}
                  placeholder={t('placeholders.paymentInstructions')}
                  rows={3}
                  {...field}
                />
              )}
            />
            <Controller
              name="email_signature"
              control={control}
              render={({ field }) => (
                <Textarea
                  label={t('branding.emailSignature')}
                  placeholder={t('placeholders.emailSignature')}
                  rows={3}
                  {...field}
                />
              )}
            />
          </div>
        </div>

        {/* Email Override Section */}
        <div className="rounded-lg border border-gray-200 bg-gray-0 p-6">
          <Title as="h3" className="mb-1 text-lg font-semibold">
            {t('emailOverride.title')}
          </Title>
          <Text className="mb-4 text-sm text-gray-500">
            {t('emailOverride.description')}
          </Text>

          {/* Warning Banner - shown when override is active */}
          {emailOverrideEnabled && emailOverrideAddress && (
            <div className="mb-4 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30">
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

          <div className="flex flex-col gap-4">
            {/* Toggle */}
            <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4">
              <Text className="font-medium text-gray-900">
                {t('emailOverride.enabled')}
              </Text>
              <Controller
                name="email_override_enabled"
                control={control}
                render={({ field: { onChange, value } }) => (
                  <SwitchComponent
                    isSelected={value}
                    onChange={onChange}
                  />
                )}
              />
            </div>

            {/* Email input - only shown when enabled */}
            {emailOverrideEnabled && (
              <Controller
                name="email_override_address"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    type="email"
                    label={t('emailOverride.address')}
                    placeholder={t('emailOverride.addressPlaceholder')}
                  />
                )}
              />
            )}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <Button
            type="submit"
            isLoading={updateBranding.isPending}
            disabled={!isDirty}
          >
            {t('save')}
          </Button>
        </div>
      </form>
    </>
  );
}
