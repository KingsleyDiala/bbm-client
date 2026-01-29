'use client';

import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  PiDownloadSimpleBold,
  PiPrinterBold,
  PiPaperPlaneTiltBold,
  PiCheckCircleBold,
  PiXCircleBold,
  PiPencilSimpleBold,
  PiEnvelopeBold,
  PiCaretDownBold,
  PiUserBold,
} from 'react-icons/pi';
import { Loader, Text } from 'rizzui';
import PageHeader from '@/app/shared/page-header';
import { Button } from '@/components/ui/button';
import { Popover } from '@/components/ui/popover';
import { routes } from '@/config/routes';
import { useAuth } from '@/lib/auth-context';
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

export default function InvoiceDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  const t = useTranslations('standalone-invoice');
  const router = useRouter();
  const { user } = useAuth();
  const businessId = user?.entityId || '';
  const { openModal } = useStackedModal();

  // Fetch invoice data
  const {
    data: invoice,
    isLoading,
    error,
  } = useStandaloneInvoice(params.id, businessId);

  // Mutations
  const downloadPdfMutation = useDownloadStandaloneInvoicePdf();
  const printPdfMutation = usePrintStandaloneInvoicePdf();
  const sendEmailMutation = useSendStandaloneInvoice();

  // Handler functions
  const handleDownload = () => {
    if (!invoice) return;
    downloadPdfMutation.mutate({
      invoiceId: invoice.id,
      businessId,
      filename: `Rechnung-${
        invoice.invoice_number_formatted || invoice.id
      }.pdf`,
    });
  };

  const handlePrint = () => {
    if (!invoice) return;
    printPdfMutation.mutate({
      invoiceId: invoice.id,
      businessId,
    });
  };

  const handleSendEmail = () => {
    if (!invoice) return;
    sendEmailMutation.mutate({
      invoiceId: invoice.id,
      businessId,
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
  if (!businessId || isLoading) {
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
                          businessId={businessId}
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
                  <MarkPaidModal invoice={invoice} businessId={businessId} />,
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
                    businessId={businessId}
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

      {/* Invoice Detail View */}
      <InvoiceDetailView invoice={invoice} businessId={businessId} />
    </>
  );
}
