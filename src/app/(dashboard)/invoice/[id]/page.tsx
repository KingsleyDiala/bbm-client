'use client';

import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  PiArrowLeftBold,
  PiDownloadSimpleBold,
  PiPrinterBold,
  PiPaperPlaneTiltBold,
  PiCheckCircleBold,
  PiXCircleBold,
  PiPencilSimpleBold,
  PiEnvelopeBold,
  PiCaretDownBold,
  PiUserBold,
  PiLinkBold,
  PiCopyBold,
  PiArrowClockwiseBold,
} from 'react-icons/pi';
import { Loader, Text } from 'rizzui';
import toast from 'react-hot-toast';
import Link from 'next/link';
import PageHeader from '@/app/shared/page-header';
import { Button } from '@/components/ui/button';
import { Popover } from '@/components/ui/popover';
import { routes } from '@/config/routes';
import {
  useStandaloneInvoice,
  useDownloadStandaloneInvoicePdf,
  usePrintStandaloneInvoicePdf,
  useSendStandaloneInvoice,
} from '@/hooks/api/use-standalone-invoices';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack';
import InvoiceDetailView from '@/app/shared/invoice/invoice-detail-view';
import MarkPaidModal from '@/app/shared/invoice/mark-paid-modal';
import VoidInvoiceModal from '@/app/shared/invoice/void-invoice-modal';
import SendEmailModal from '@/app/shared/invoice/send-email-modal';
import ResendPaymentLinkModal from '@/app/shared/invoice/resend-payment-link-modal';

export default function InvoiceDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  const t = useTranslations('standalone-invoice');
  const router = useRouter();
  const { openModal } = useStackedModal();

  // Fetch invoice data
  const {
    data: invoice,
    isLoading,
    error,
  } = useStandaloneInvoice(params.id);

  // Mutations
  const downloadPdfMutation = useDownloadStandaloneInvoicePdf();
  const printPdfMutation = usePrintStandaloneInvoicePdf();
  const sendEmailMutation = useSendStandaloneInvoice();

  // Handler functions
  const handleDownload = () => {
    if (!invoice) return;
    downloadPdfMutation.mutate({
      invoiceId: invoice.id,
      filename: `${t('pdfFilenamePrefix')}${
        invoice.invoice_number_formatted || invoice.id
      }.pdf`,
    });
  };

  const handlePrint = () => {
    if (!invoice) return;
    printPdfMutation.mutate({
      invoiceId: invoice.id,
    });
  };

  const handleSendEmail = () => {
    if (!invoice) return;
    sendEmailMutation.mutate({
      invoiceId: invoice.id,
    });
  };

  const handleEdit = () => {
    router.push(routes.invoice.edit(params.id));
  };

  // Page header configuration
  const pageHeader = {
    title: invoice?.invoice_number_formatted || t('invoiceDetails'),
    breadcrumb: [
      {
        href: routes.eCommerce.dashboard,
        name: t('breadcrumb.home'),
      },
      {
        href: routes.invoice.home,
        name: t('title'),
      },
      {
        name: invoice?.invoice_number_formatted || t('breadcrumb.details'),
      },
    ],
  };

  // Determine available actions based on status
  const canEdit =
    invoice && ['DRAFT', 'SENT', 'OVERDUE'].includes(invoice.status);
  const canSend =
    invoice && ['DRAFT', 'SENT', 'OVERDUE'].includes(invoice.status);
  const canMarkPaid =
    invoice && ['SENT', 'OVERDUE', 'PARTIAL'].includes(invoice.status);
  const canVoid =
    invoice && ['DRAFT', 'SENT', 'OVERDUE', 'PARTIAL'].includes(invoice.status);

  // Loading state
  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-2">
        <Text className="text-red-500">{t('errors.loadFailed')}</Text>
        <Button
          variant="outline"
          onClick={() => router.push(routes.invoice.home)}
        >
          {t('backToList')}
        </Button>
      </div>
    );
  }

  // No invoice found
  if (!invoice) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-2">
        <Text className="text-gray-500">{t('errors.notFound')}</Text>
        <Button
          variant="outline"
          onClick={() => router.push(routes.invoice.home)}
        >
          {t('backToList')}
        </Button>
      </div>
    );
  }

  return (
    <>
      <Link
        href={routes.invoice.home}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 transition-colors hover:text-gray-900"
      >
        <PiArrowLeftBold className="h-4 w-4" />
        {t('backToList')}
      </Link>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex flex-wrap items-center gap-2 @lg:mt-0">
          {/* Edit Button */}
          {canEdit && (
            <Button variant="outline" onClick={handleEdit} className="gap-1.5">
              <PiPencilSimpleBold className="h-4 w-4" />
              {t('actions.edit')}
            </Button>
          )}

          {/* Send Email Dropdown */}
          {canSend && (
            <Popover
              placement="bottom-start"
              className="z-50"
              content={({ setOpen }) => (
                <div className="w-[300px] py-2">
                  {/* Send to Customer */}
                  <button
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                    onClick={() => {
                      handleSendEmail();
                      setOpen(false);
                    }}
                    disabled={
                      sendEmailMutation.isPending || !invoice?.customer?.email
                    }
                  >
                    <PiUserBold className="h-5 w-5 text-gray-500" />
                    <div className="flex-1">
                      <div className="font-medium">
                        {t('sendEmail.toCustomer')}
                      </div>
                      <div className="truncate text-xs text-gray-500">
                        {invoice?.customer?.email ||
                          t('sendEmail.noCustomerEmail')}
                      </div>
                    </div>
                  </button>

                  {/* Send to Custom Email */}
                  <button
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => {
                      openModal(
                        <SendEmailModal
                          invoice={invoice}
                        />,
                        { size: 'lg' }
                      );
                      setOpen(false);
                    }}
                  >
                    <PiEnvelopeBold className="h-5 w-5 text-gray-500" />
                    <div className="flex-1">
                      <div className="font-medium">
                        {t('sendEmail.toCustomEmail')}
                      </div>
                      <div className="text-xs text-gray-500">
                        {t('sendEmail.toCustomEmailDescription')}
                      </div>
                    </div>
                  </button>
                </div>
              )}
            >
              <Button
                variant="outline"
                className="gap-1.5"
                disabled={sendEmailMutation.isPending}
              >
                {sendEmailMutation.isPending ? (
                  <Loader size="sm" />
                ) : (
                  <PiPaperPlaneTiltBold className="h-4 w-4" />
                )}
                {t('actions.sendEmail')}
                <PiCaretDownBold className="h-3 w-3" />
              </Button>
            </Popover>
          )}

          {/* Mark as Paid Button */}
          {canMarkPaid && (
            <Button
              variant="outline"
              onClick={() =>
                openModal(
                  <MarkPaidModal invoice={invoice} />,
                  { size: 'lg' }
                )
              }
              className="gap-1.5 text-green-600 hover:bg-green-50 hover:text-green-700"
            >
              <PiCheckCircleBold className="h-4 w-4" />
              {t('actions.markPaid')}
            </Button>
          )}

          {/* Void Button */}
          {canVoid && (
            <Button
              variant="outline"
              onClick={() =>
                openModal(
                  <VoidInvoiceModal
                    invoice={invoice}
                  />,
                  { size: 'xl' }
                )
              }
              className="gap-1.5 text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              <PiXCircleBold className="h-4 w-4" />
              {t('actions.void')}
            </Button>
          )}

          {/* Print Button */}
          <Button
            variant="outline"
            onClick={handlePrint}
            isLoading={printPdfMutation.isPending}
            className="gap-1.5"
          >
            <PiPrinterBold className="h-4 w-4" />
            {t('actions.print')}
          </Button>

          {/* Download Button */}
          <Button
            onClick={handleDownload}
            isLoading={downloadPdfMutation.isPending}
            className="gap-1.5 bg-gray-900 text-gray-0 hover:bg-gray-800"
          >
            <PiDownloadSimpleBold className="h-4 w-4" />
            {t('download')}
          </Button>
        </div>
      </PageHeader>

      {/* Payment Link Status Banner */}
      {invoice.payment_link_url && (() => {
        const isActive =
          !['PAID', 'VOID'].includes(invoice.status) &&
          invoice.payment_link_expires_at &&
          new Date(invoice.payment_link_expires_at) > new Date();
        const canResend =
          !['PAID', 'VOID', 'DRAFT'].includes(invoice.status) &&
          !!invoice.customer?.email;
        const resendCount = invoice.payment_link_resend_count ?? 0;

        return isActive ? (
          <div className="mb-4 flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 p-3 dark:border-blue-900 dark:bg-blue-950/30">
            <div className="flex items-center gap-2">
              <PiLinkBold className="h-4 w-4 text-blue-500 dark:text-blue-400" />
              <Text className="text-sm font-medium text-blue-700 dark:text-blue-300">
                {t('paymentLink.active')}
              </Text>
              <Text className="text-xs text-blue-600 dark:text-blue-400">
                {t('paymentLink.expiresAt', {
                  date: new Date(invoice.payment_link_expires_at!).toLocaleDateString('de-DE', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  }),
                })}
              </Text>
              {resendCount > 0 && (
                <Text className="text-xs text-blue-500 dark:text-blue-400">
                  ({t('paymentLink.resendCount', { count: resendCount })})
                </Text>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100 dark:text-blue-300 dark:hover:bg-blue-900/30"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(invoice.payment_link_url!);
                    toast.success(t('paymentLink.copied'));
                  } catch {
                    toast.error(t('paymentLink.copyFailed'));
                  }
                }}
              >
                <PiCopyBold className="h-3.5 w-3.5" />
                {t('paymentLink.copyLink')}
              </button>
              {canResend && (
                <button
                  type="button"
                  className="flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100 dark:text-blue-300 dark:hover:bg-blue-900/30"
                  onClick={() =>
                    openModal(
                      <ResendPaymentLinkModal
                        invoice={invoice}
                        resendCount={resendCount}
                        isExpired={false}
                      />,
                      { size: 'sm' }
                    )
                  }
                >
                  <PiArrowClockwiseBold className="h-3.5 w-3.5" />
                  {t('paymentLink.resend')}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="mb-4 flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950/30">
            <div className="flex items-center gap-2">
              <PiLinkBold className="h-4 w-4 text-amber-500 dark:text-amber-400" />
              <Text className="text-sm font-medium text-amber-700 dark:text-amber-300">
                {t('paymentLink.expired')}
              </Text>
              {resendCount > 0 && (
                <Text className="text-xs text-amber-500 dark:text-amber-400">
                  ({t('paymentLink.resendCount', { count: resendCount })})
                </Text>
              )}
            </div>
            {canResend && (
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 border-amber-300 text-amber-700 hover:bg-amber-100 dark:border-amber-800 dark:text-amber-300 dark:hover:bg-amber-900/30"
                onClick={() =>
                  openModal(
                    <ResendPaymentLinkModal
                      invoice={invoice}
                      resendCount={resendCount}
                      isExpired={true}
                    />,
                    { size: 'sm' }
                  )
                }
              >
                <PiArrowClockwiseBold className="h-3.5 w-3.5" />
                {t('paymentLink.resend')}
              </Button>
            )}
          </div>
        );
      })()}

      {/* Invoice Detail View */}
      <InvoiceDetailView invoice={invoice} />
    </>
  );
}
