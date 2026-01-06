'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
} from '@heroui/react';
import {
  PiCheckCircle,
  PiXCircle,
  PiReceipt,
  PiDownload,
  PiDotsThreeVertical,
} from 'react-icons/pi';
import { InvoiceStatus } from '@/data/api/helper/fahrschule/invoice-data';
import { useDownloadInvoicePdf } from '@/hooks/api/use-invoice-lifecycle';
import FinalizeInvoiceModal from './finalize-invoice-modal';
import VoidInvoiceModal from './void-invoice-modal';
import CreateCreditNoteModal from './create-credit-note-modal';
import cn from '@/utils/class-names';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';

// ============================================================================
// TYPES
// ============================================================================

interface InvoiceLifecycleActionsProps {
  invoiceId: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  studentId?: string;
  totalAmount: number;
  variant?: 'buttons' | 'dropdown';
  className?: string;
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * InvoiceLifecycleActions - Reusable component for invoice action buttons
 *
 * Provides buttons/dropdown menu for:
 * - Finalize (DRAFT only)
 * - Void (DRAFT or SENT)
 * - Create Credit Note (SENT, PAID, PARTIAL, or OVERDUE)
 * - Download PDF (all non-DRAFT)
 */
const InvoiceLifecycleActions = ({
  invoiceId,
  invoiceNumber,
  status,
  studentId,
  totalAmount,
  variant = 'dropdown',
  className,
}: InvoiceLifecycleActionsProps): JSX.Element => {
  const t = useTranslations('invoice');
  const downloadPdf = useDownloadInvoicePdf();
  const { canCreate, canUpdate } = useEntityPermissions('invoices');

  // Modal states
  const [isFinalizeModalOpen, setIsFinalizeModalOpen] = useState(false);
  const [isVoidModalOpen, setIsVoidModalOpen] = useState(false);
  const [isCreditNoteModalOpen, setIsCreditNoteModalOpen] = useState(false);

  // ============================================================================
  // VISIBILITY LOGIC
  // ============================================================================

  // Determine which actions are available based on status AND permissions
  // Finalize and Void require UPDATE permission
  const canFinalize = status === InvoiceStatus.DRAFT && canUpdate;
  const canVoid =
    (status === InvoiceStatus.DRAFT || status === InvoiceStatus.SENT) &&
    canUpdate;
  // Create Credit Note requires CREATE permission
  const canCreateCreditNote =
    (status === InvoiceStatus.SENT ||
      status === InvoiceStatus.PAID ||
      status === InvoiceStatus.PARTIAL ||
      status === InvoiceStatus.OVERDUE) &&
    canCreate;
  // Download PDF only requires read permission (if they can see the list, they can download)
  const canDownloadPdf = status !== InvoiceStatus.DRAFT;

  // ============================================================================
  // HANDLERS
  // ============================================================================

  // Handler for PDF download
  const handleDownloadPdf = () => {
    downloadPdf.mutate({
      invoiceId,
      filename: `Rechnung-${invoiceNumber}.pdf`,
    });
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  // If no actions available, return null
  if (!canFinalize && !canVoid && !canCreateCreditNote && !canDownloadPdf) {
    return <></>;
  }

  // Render as button group
  if (variant === 'buttons') {
    return (
      <>
        <div className={cn('flex items-center gap-2', className)}>
          {canFinalize && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFinalizeModalOpen(true)}
              className="border-green-600 text-green-600 hover:bg-green-50"
            >
              <PiCheckCircle className="h-4 w-4" />
              <span className="ml-1.5">{t('actions.finalize')}</span>
            </Button>
          )}

          {canVoid && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsVoidModalOpen(true)}
              className="border-red-600 text-red-600 hover:bg-red-50"
            >
              <PiXCircle className="h-4 w-4" />
              <span className="ml-1.5">{t('actions.void')}</span>
            </Button>
          )}

          {canCreateCreditNote && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsCreditNoteModalOpen(true)}
              className="border-primary text-primary hover:bg-primary/5"
            >
              <PiReceipt className="h-4 w-4" />
              <span className="ml-1.5">{t('actions.createCreditNote')}</span>
            </Button>
          )}

          {canDownloadPdf && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownloadPdf}
              disabled={downloadPdf.isLoading}
              className="border-gray-600 text-gray-600 hover:bg-gray-50"
            >
              <PiDownload className="h-4 w-4" />
              <span className="ml-1.5">
                {downloadPdf.isLoading
                  ? t('actions.downloading')
                  : t('actions.downloadPdf')}
              </span>
            </Button>
          )}
        </div>

        {/* Modals */}
        {canFinalize && (
          <FinalizeInvoiceModal
            isOpen={isFinalizeModalOpen}
            onClose={() => setIsFinalizeModalOpen(false)}
            invoiceId={invoiceId}
            studentId={studentId}
            invoiceNumber={invoiceNumber}
          />
        )}

        {canVoid && (
          <VoidInvoiceModal
            isOpen={isVoidModalOpen}
            onClose={() => setIsVoidModalOpen(false)}
            invoiceId={invoiceId}
            studentId={studentId}
            invoiceNumber={invoiceNumber}
          />
        )}

        {canCreateCreditNote && (
          <CreateCreditNoteModal
            isOpen={isCreditNoteModalOpen}
            onClose={() => setIsCreditNoteModalOpen(false)}
            invoiceId={invoiceId}
            studentId={studentId}
            invoiceNumber={invoiceNumber}
            totalAmount={totalAmount}
          />
        )}
      </>
    );
  }

  // Render as dropdown menu (default)
  return (
    <>
      <Dropdown
        placement="bottom-end"
        classNames={{
          base: 'before:bg-default-200',
          content: 'border border-gray-200 bg-white shadow-lg',
        }}
      >
        <DropdownTrigger>
          <Button
            variant="outline"
            size="sm"
            className={cn('h-8 w-8 min-w-8 border-gray-300 p-0', className)}
          >
            <PiDotsThreeVertical className="h-4 w-4" />
          </Button>
        </DropdownTrigger>

        <DropdownMenu
          aria-label="Invoice actions"
          variant="flat"
          items={
            [
              canFinalize
                ? { key: 'finalize', action: 'finalize' as const }
                : null,
              canVoid ? { key: 'void', action: 'void' as const } : null,
              canCreateCreditNote
                ? { key: 'credit-note', action: 'credit-note' as const }
                : null,
              canDownloadPdf
                ? { key: 'download', action: 'download' as const }
                : null,
            ].filter(Boolean) as { key: string; action: string }[]
          }
        >
          {(item) => {
            if (item.action === 'finalize') {
              return (
                <DropdownItem
                  key="finalize"
                  startContent={
                    <PiCheckCircle className="h-4 w-4 text-green-600" />
                  }
                  className="text-green-600"
                  onPress={() => setIsFinalizeModalOpen(true)}
                >
                  {t('actions.finalize')}
                </DropdownItem>
              );
            }
            if (item.action === 'void') {
              return (
                <DropdownItem
                  key="void"
                  startContent={<PiXCircle className="h-4 w-4 text-red-600" />}
                  className="text-red-600"
                  onPress={() => setIsVoidModalOpen(true)}
                >
                  {t('actions.void')}
                </DropdownItem>
              );
            }
            if (item.action === 'credit-note') {
              return (
                <DropdownItem
                  key="credit-note"
                  startContent={<PiReceipt className="h-4 w-4 text-primary" />}
                  className="text-primary"
                  onPress={() => setIsCreditNoteModalOpen(true)}
                >
                  {t('actions.createCreditNote')}
                </DropdownItem>
              );
            }
            return (
              <DropdownItem
                key="download"
                startContent={<PiDownload className="h-4 w-4 text-gray-600" />}
                className="text-gray-600"
                onPress={handleDownloadPdf}
                isDisabled={downloadPdf.isLoading}
              >
                {downloadPdf.isLoading
                  ? t('actions.downloading')
                  : t('actions.downloadPdf')}
              </DropdownItem>
            );
          }}
        </DropdownMenu>
      </Dropdown>

      {/* Modals */}
      {canFinalize && (
        <FinalizeInvoiceModal
          isOpen={isFinalizeModalOpen}
          onClose={() => setIsFinalizeModalOpen(false)}
          invoiceId={invoiceId}
          studentId={studentId}
          invoiceNumber={invoiceNumber}
        />
      )}

      {canVoid && (
        <VoidInvoiceModal
          isOpen={isVoidModalOpen}
          onClose={() => setIsVoidModalOpen(false)}
          invoiceId={invoiceId}
          studentId={studentId}
          invoiceNumber={invoiceNumber}
        />
      )}

      {canCreateCreditNote && (
        <CreateCreditNoteModal
          isOpen={isCreditNoteModalOpen}
          onClose={() => setIsCreditNoteModalOpen(false)}
          invoiceId={invoiceId}
          studentId={studentId}
          invoiceNumber={invoiceNumber}
          totalAmount={totalAmount}
        />
      )}
    </>
  );
};

export default InvoiceLifecycleActions;
