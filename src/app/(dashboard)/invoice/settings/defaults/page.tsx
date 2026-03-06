'use client';

import { useTranslations } from 'next-intl';
import { useForm, Controller } from 'react-hook-form';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Text, Title } from '@/components/ui/text';
import Link from 'next/link';
import {
  useInvoiceDefaults,
  useUpdateInvoiceDefaults,
} from '@/hooks/api/use-invoice-defaults';
import { PiArrowLeftBold } from 'react-icons/pi';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { Loader } from 'rizzui';

interface DefaultsFormData {
  default_customer_notes: string;
  default_payment_terms: string;
}

export default function InvoiceDefaultsPage() {
  const t = useTranslations('standalone-invoice');
  const tForms = useTranslations('forms');
  const { showError } = useFeedbackModal();

  const { data: defaults, isLoading } = useInvoiceDefaults();
  const updateDefaults = useUpdateInvoiceDefaults();

  const {
    control,
    handleSubmit,
    formState: { isDirty },
  } = useForm<DefaultsFormData>({
    defaultValues: {
      default_customer_notes: defaults?.default_customer_notes || '',
      default_payment_terms: defaults?.default_payment_terms || '',
    },
    values: {
      default_customer_notes: defaults?.default_customer_notes || '',
      default_payment_terms: defaults?.default_payment_terms || '',
    },
  });

  const pageHeader = {
    title: t('defaults.title'),
    breadcrumb: [
      { href: routes.eCommerce.dashboard, name: t('breadcrumb.home') },
      { href: routes.invoice.home, name: t('title') },
      { href: `${routes.invoice.home}/settings`, name: t('settings.title') },
      { name: t('defaults.title') },
    ],
  };

  const onSubmit = async (data: DefaultsFormData) => {
    try {
      const response = await updateDefaults.mutateAsync({
        default_customer_notes: data.default_customer_notes || null,
        default_payment_terms: data.default_payment_terms || null,
      });
      toast.success(response.message || t('defaults.success.updated'));
    } catch (error) {
      const errorMessage =
        error instanceof AxiosError
          ? error.response?.data?.message || t('defaults.errors.updateFailed')
          : t('defaults.errors.updateFailed');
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

  return (
    <>
      {backLink}
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Info Section */}
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
          <Text className="text-sm text-blue-700">
            {t('defaults.infoText')}
          </Text>
        </div>

        {/* Default Notes Section */}
        <div className="rounded-lg border border-gray-200 bg-gray-0 p-6">
          <Title as="h3" className="mb-2 text-lg font-semibold">
            {t('defaults.customerNotesTitle')}
          </Title>
          <Text className="mb-4 text-sm text-gray-500">
            {t('defaults.customerNotesDescription')}
          </Text>
          <Controller
            name="default_customer_notes"
            control={control}
            render={({ field }) => (
              <Textarea
                color="primary"
                label={t('defaults.customerNotesLabel')}
                placeholder={t('defaults.customerNotesPlaceholder')}
                rows={4}
                {...field}
              />
            )}
          />
        </div>

        {/* Default Payment Terms Section */}
        <div className="rounded-lg border border-gray-200 bg-gray-0 p-6">
          <Title as="h3" className="mb-2 text-lg font-semibold">
            {t('defaults.paymentTermsTitle')}
          </Title>
          <Text className="mb-4 text-sm text-gray-500">
            {t('defaults.paymentTermsDescription')}
          </Text>
          <Controller
            name="default_payment_terms"
            control={control}
            render={({ field }) => (
              <Textarea
                color="primary"
                label={t('defaults.paymentTermsLabel')}
                placeholder={t('defaults.paymentTermsPlaceholder')}
                rows={4}
                {...field}
              />
            )}
          />
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <Button
            color="primary"
            type="submit"
            isLoading={updateDefaults.isPending}
            disabled={!isDirty}
          >
            {t('save')}
          </Button>
        </div>
      </form>
    </>
  );
}
