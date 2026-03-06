'use client';

import { useTranslations } from 'next-intl';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text, Title } from '@/components/ui/text';
import {
  useBusiness,
  useUpdateBusiness,
} from '@/hooks/api/use-invoice-defaults';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { Loader } from 'rizzui';
import { PiArrowLeftBold, PiInfoBold } from 'react-icons/pi';
import Link from 'next/link';

const numberingSchema = z.object({
  invoice_prefix: z
    .string()
    .min(1, 'Prefix is required')
    .max(10, 'Prefix must be 10 characters or less')
    .regex(/^[A-Za-z0-9-]+$/, 'Only letters, numbers, and hyphens allowed'),
});

type NumberingFormData = z.infer<typeof numberingSchema>;

export default function InvoiceNumberingPage() {
  const t = useTranslations('standalone-invoice');
  const tForms = useTranslations('forms');
  const { showError } = useFeedbackModal();

  const { data: business, isLoading } = useBusiness();
  const updateBusiness = useUpdateBusiness();

  const {
    control,
    handleSubmit,
    watch,
    formState: { isDirty, errors },
  } = useForm<NumberingFormData>({
    resolver: zodResolver(numberingSchema),
    defaultValues: {
      invoice_prefix: business?.invoice_prefix || 'INV',
    },
    values: {
      invoice_prefix: business?.invoice_prefix || 'INV',
    },
  });

  const pageHeader = {
    title: t('numbering.title'),
    breadcrumb: [
      { href: routes.eCommerce.dashboard, name: t('breadcrumb.home') },
      { href: routes.invoice.home, name: t('title') },
      { href: `${routes.invoice.home}/settings`, name: t('settings.title') },
      { name: t('numbering.title') },
    ],
  };

  const onSubmit = async (data: NumberingFormData) => {
    try {
      const response = await updateBusiness.mutateAsync({
        invoice_prefix: data.invoice_prefix.toUpperCase(),
      });
      toast.success(response.message || t('numbering.success.updated'));
    } catch (error) {
      const errorMessage =
        error instanceof AxiosError
          ? error.response?.data?.message || t('numbering.errors.updateFailed')
          : t('numbering.errors.updateFailed');
      showError(errorMessage, {
        title: t('error'),
        primaryButtonText: tForms('close'),
      });
    }
  };

  const backLink = (
    <Link
      href={routes.invoice.settings}
      className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 transition-colors hover:text-gray-900"
    >
      <PiArrowLeftBold className="h-4 w-4" />
      {t('settings.title')}
    </Link>
  );

  if (isLoading) {
    return (
      <>
        {backLink}
        <PageHeader
          title={pageHeader.title}
          breadcrumb={pageHeader.breadcrumb}
        />
        <div className="flex h-64 items-center justify-center">
          <Loader size="lg" />
        </div>
      </>
    );
  }

  // Watch the prefix field for live preview updates
  const watchedPrefix = watch('invoice_prefix');

  // Calculate next invoice number preview
  const currentYear = new Date().getFullYear();
  const nextSequence = (business?.invoice_sequence || 0) + 1;

  return (
    <>
      {backLink}
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Info Section */}
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
          <div className="flex items-start gap-3">
            <PiInfoBold className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-600" />
            <Text className="text-sm text-blue-700">
              {t('numbering.infoText')}
            </Text>
          </div>
        </div>

        {/* Invoice Prefix Section */}
        <div className="rounded-lg border border-gray-200 bg-gray-0 p-6">
          <Title as="h3" className="mb-2 text-lg font-semibold">
            {t('numbering.prefixTitle')}
          </Title>
          <Text className="mb-4 text-sm text-gray-500">
            {t('numbering.prefixDescription')}
          </Text>

          <div className="grid gap-6 md:grid-cols-2">
            <Controller
              name="invoice_prefix"
              control={control}
              render={({ field }) => (
                <Input
                  label={t('numbering.prefixLabel')}
                  placeholder="INV"
                  maxLength={10}
                  error={errors.invoice_prefix?.message}
                  {...field}
                  onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                />
              )}
            />

            {/* Preview */}
            <div>
              <Text className="mb-2 text-sm font-medium text-gray-700">
                {t('numbering.previewLabel')}
              </Text>
              <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
                <Text className="font-mono text-lg font-semibold text-gray-900">
                  {watchedPrefix || 'INV'}-{currentYear}-
                  {String(nextSequence).padStart(5, '0')}
                </Text>
              </div>
              <Text className="mt-2 text-xs text-gray-500">
                {t('numbering.previewNote')}
              </Text>
            </div>
          </div>
        </div>

        {/* Current Sequence Info */}
        <div className="rounded-lg border border-gray-200 bg-gray-0 p-6">
          <Title as="h3" className="mb-2 text-lg font-semibold">
            {t('numbering.sequenceTitle')}
          </Title>
          <Text className="mb-4 text-sm text-gray-500">
            {t('numbering.sequenceDescription')}
          </Text>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
              <Text className="text-sm text-gray-500">
                {t('numbering.currentYear')}
              </Text>
              <Text className="text-xl font-semibold text-gray-900">
                {currentYear}
              </Text>
            </div>
            <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
              <Text className="text-sm text-gray-500">
                {t('numbering.lastSequence')}
              </Text>
              <Text className="text-xl font-semibold text-gray-900">
                {business?.invoice_sequence || 0}
              </Text>
            </div>
            <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
              <Text className="text-sm text-gray-500">
                {t('numbering.nextNumber')}
              </Text>
              <Text className="text-xl font-semibold text-primary">
                {watchedPrefix || 'INV'}-{currentYear}-
                {String(nextSequence).padStart(5, '0')}
              </Text>
            </div>
          </div>
        </div>

        {/* Warning about changing prefix */}
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
          <div className="flex items-start gap-3">
            <PiInfoBold className="mt-0.5 h-5 w-5 flex-shrink-0 text-yellow-600" />
            <div>
              <Text className="font-medium text-yellow-800">
                {t('numbering.warningTitle')}
              </Text>
              <Text className="mt-1 text-sm text-yellow-700">
                {t('numbering.warningText')}
              </Text>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <Button
            color="primary"
            type="submit"
            isLoading={updateBusiness.isPending}
            disabled={!isDirty}
          >
            {t('save')}
          </Button>
        </div>
      </form>
    </>
  );
}
