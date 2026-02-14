'use client';

import { useParams, useRouter } from 'next/navigation';
import {
  useCostEstimate,
  useDownloadCostEstimatePdf,
} from '@/hooks/api/use-cost-estimates';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { Button } from '@/components/ui/button';
import { Text, Title, Badge } from 'rizzui';
import { useTranslations } from 'next-intl';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { PiArrowLeft, PiDownload, PiEnvelope, PiPrinter } from 'react-icons/pi';
import { routes } from '@/config/routes';
import FinSuitePageNavigation from '@/app/shared/finsuite/finsuite-page-navigation';
import {
  CostEstimateStatus,
  CostEstimateType,
} from '@/data/api/helper/fahrschule/cost-estimate-data';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import SendEmailModal from '@/app/shared/finsuite/cost-estimates/send-email-modal';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

// ============================================================================
// HELPERS
// ============================================================================

function getStatusBadge(status: CostEstimateStatus) {
  switch (status) {
    case CostEstimateStatus.DRAFT:
      return <Badge className="bg-gray-100 text-gray-700">Entwurf</Badge>;
    case CostEstimateStatus.SENT:
      return <Badge color="info">Versendet</Badge>;
    case CostEstimateStatus.EXPIRED:
      return <Badge color="danger">Abgelaufen</Badge>;
    default:
      return null;
  }
}

function getTypeBadge(type: CostEstimateType) {
  switch (type) {
    case CostEstimateType.STUDENT:
      return <Badge className="bg-blue-100 text-blue-700">Fahrschüler</Badge>;
    case CostEstimateType.CUSTOM:
      return (
        <Badge className="bg-purple-100 text-purple-700">Individuell</Badge>
      );
    default:
      return null;
  }
}

// ============================================================================
// COMPONENT
// ============================================================================

export default function CostEstimateDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const t = useTranslations('costEstimate');
  const tCommon = useTranslations('common');
  const { openModal, closeModal } = useStackedModal();
  const [isDownloading, setIsDownloading] = useState(false);
  const { showError } = useFeedbackModal();

  const id = params.id as string;

  const { data: estimate, isLoading, error } = useCostEstimate(id);
  const downloadPdf = useDownloadCostEstimatePdf();

  const handleDownload = () => {
    if (!estimate) return;
    setIsDownloading(true);
    downloadPdf.mutate(
      {
        id: estimate.id,
        filename: `Kostenvoranschlag-${
          estimate.estimate_number_formatted || estimate.estimate_number
        }.pdf`,
      },
      {
        onSuccess: () => {
          setIsDownloading(false);
          toast.success(t('messages.pdfDownloaded'));
        },
        onError: (error: any) => {
          setIsDownloading(false);
          showError(
            error?.response?.data?.message ||
              error?.message ||
              t('errors.downloadFailed'),
            { title: t('errors.title') }
          );
        },
      }
    );
  };

  const handleSendEmail = () => {
    if (!estimate) return;
    openModal(<SendEmailModal estimate={estimate} onClose={closeModal} />);
  };

  const handlePrint = () => {
    window.print();
  };

  // Loading state
  if (isLoading) {
    return (
      <>
        <FinSuitePageNavigation />
        <div className="flex h-[400px] w-full items-center justify-center">
          <LoadingSpinner />
        </div>
      </>
    );
  }

  // Error state
  if (error || !estimate) {
    return (
      <>
        <FinSuitePageNavigation />
        <div className="flex h-[400px] w-full flex-col items-center justify-center gap-4">
          <Text className="text-gray-500">{t('errors.fetchFailed')}</Text>
          <Button
            variant="outline"
            onClick={() =>
              router.push(routes.fsManager.finSuite.costEstimates.index)
            }
          >
            <PiArrowLeft className="me-1.5 h-4 w-4" />
            {tCommon('actions.back')}
          </Button>
        </div>
      </>
    );
  }

  const formatCurrency = (amount: number | string) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
    }).format(num);
  };

  return (
    <>
      <FinSuitePageNavigation />
      <div className="mt-4 @container">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                router.push(routes.fsManager.finSuite.costEstimates.index)
              }
            >
              <PiArrowLeft className="me-1.5 h-4 w-4" />
              {tCommon('actions.back')}
            </Button>
            <div>
              <div className="flex items-center gap-2">
                <Title as="h1" className="text-xl font-semibold">
                  {estimate.estimate_number_formatted ||
                    `KV-${estimate.estimate_number}`}
                </Title>
                {getStatusBadge(estimate.status)}
                {getTypeBadge(estimate.type)}
              </div>
              <Text className="text-sm text-gray-500">
                {t('fields.createdAt')}:{' '}
                {format(new Date(estimate.created_at), 'dd.MM.yyyy', {
                  locale: de,
                })}
              </Text>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <PiPrinter className="me-1.5 h-4 w-4" />
              {t('actions.print')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownload}
              isLoading={isDownloading}
            >
              <PiDownload className="me-1.5 h-4 w-4" />
              {isDownloading ? t('actions.downloading') : t('actions.download')}
            </Button>
            <Button size="sm" onClick={handleSendEmail}>
              <PiEnvelope className="me-1.5 h-4 w-4" />
              {t('actions.sendEmail')}
            </Button>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid gap-6 @3xl:grid-cols-3">
          {/* Left Column - Details */}
          <div className="space-y-6 @3xl:col-span-1">
            {/* Recipient Info */}
            <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
              <Title
                as="h3"
                className="mb-4 text-sm font-semibold uppercase text-gray-500"
              >
                {t('create.customMode.recipientSection')}
              </Title>
              <div className="space-y-2">
                <div>
                  <Text className="text-xs text-gray-500">
                    {t('fields.recipientName')}
                  </Text>
                  <Text className="font-medium">{estimate.recipient_name}</Text>
                </div>
                {estimate.recipient_email && (
                  <div>
                    <Text className="text-xs text-gray-500">
                      {t('fields.recipientEmail')}
                    </Text>
                    <Text>{estimate.recipient_email}</Text>
                  </div>
                )}
                {estimate.recipient_phone && (
                  <div>
                    <Text className="text-xs text-gray-500">
                      {t('fields.recipientPhone')}
                    </Text>
                    <Text>{estimate.recipient_phone}</Text>
                  </div>
                )}
                {estimate.recipient_address && (
                  <div>
                    <Text className="text-xs text-gray-500">
                      {t('fields.recipientAddress')}
                    </Text>
                    <Text>
                      {estimate.recipient_address}
                      {estimate.recipient_postcode &&
                        `, ${estimate.recipient_postcode}`}
                      {estimate.recipient_city && ` ${estimate.recipient_city}`}
                    </Text>
                  </div>
                )}
              </div>
            </div>

            {/* Class & Price Info */}
            <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
              <Title
                as="h3"
                className="mb-4 text-sm font-semibold uppercase text-gray-500"
              >
                {t('create.classSection.title')}
              </Title>
              <div className="space-y-2">
                <div>
                  <Text className="text-xs text-gray-500">
                    {t('fields.class')}
                  </Text>
                  <Text className="font-medium">
                    {estimate.class?.name || '-'}
                  </Text>
                </div>
                <div>
                  <Text className="text-xs text-gray-500">
                    {t('fields.priceList')}
                  </Text>
                  <Text>{estimate.price_list?.name || '-'}</Text>
                </div>
                <div>
                  <Text className="text-xs text-gray-500">
                    {t('fields.validUntil')}
                  </Text>
                  <Text>
                    {format(new Date(estimate.valid_until), 'dd.MM.yyyy', {
                      locale: de,
                    })}
                  </Text>
                </div>
              </div>
            </div>

            {/* Summary */}
            <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
              <Title
                as="h3"
                className="mb-4 text-sm font-semibold uppercase text-gray-500"
              >
                Zusammenfassung
              </Title>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Text className="text-gray-600">
                    {t('create.summary.subtotal')}
                  </Text>
                  <Text>{formatCurrency(estimate.subtotal)}</Text>
                </div>
                {estimate.discount_amount &&
                  parseFloat(String(estimate.discount_amount)) > 0 && (
                    <div className="flex justify-between text-green-600">
                      <Text>{t('create.summary.discount')}</Text>
                      <Text>-{formatCurrency(estimate.discount_amount)}</Text>
                    </div>
                  )}
                <div className="flex justify-between">
                  <Text className="text-gray-600">
                    {t('create.summary.tax')}
                  </Text>
                  <Text>{formatCurrency(estimate.tax_amount)}</Text>
                </div>
                <div className="mt-2 flex justify-between border-t pt-2">
                  <Text className="font-semibold">
                    {t('create.summary.total')}
                  </Text>
                  <Text className="text-lg font-bold">
                    {formatCurrency(estimate.total_amount)}
                  </Text>
                </div>
              </div>
            </div>

            {/* Notes */}
            {estimate.notes && (
              <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
                <Title
                  as="h3"
                  className="mb-4 text-sm font-semibold uppercase text-gray-500"
                >
                  {t('fields.notes')}
                </Title>
                <Text className="whitespace-pre-wrap text-sm">
                  {estimate.notes}
                </Text>
              </div>
            )}
          </div>

          {/* Right Column - Line Items */}
          <div className="@3xl:col-span-2">
            <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
              <Title
                as="h3"
                className="mb-4 text-sm font-semibold uppercase text-gray-500"
              >
                {t('create.lineItemsSection.title')}
              </Title>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b text-left text-sm text-gray-500">
                      <th className="pb-2 font-medium">
                        {t('create.lineItemsSection.description')}
                      </th>
                      <th className="pb-2 text-center font-medium">
                        {t('create.lineItemsSection.quantity')}
                      </th>
                      <th className="pb-2 text-right font-medium">
                        {t('create.lineItemsSection.unitPrice')}
                      </th>
                      <th className="pb-2 text-right font-medium">
                        {t('create.lineItemsSection.total')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {(estimate.line_items as any[])?.map(
                      (item: any, index: number) => (
                        <tr key={index} className="border-b last:border-0">
                          <td className="py-3">
                            {item.description || item.name}
                          </td>
                          <td className="py-3 text-center">{item.quantity}</td>
                          <td className="py-3 text-right">
                            {formatCurrency(item.unit_price || item.unitPrice)}
                          </td>
                          <td className="py-3 text-right font-medium">
                            {formatCurrency(
                              item.total ||
                                item.quantity *
                                  (item.unit_price || item.unitPrice)
                            )}
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
