'use client';

import React, { useCallback } from 'react';
import ControlledTable from '@/components/controlled-table';
import { HeaderCell } from '@/components/ui/table';
import type { ColumnType } from 'rc-table';
import {
  TComplianceDocument,
  DOCUMENT_TYPE_LABELS,
} from '@/types/compliance-documents';
import {
  ComplianceStatusBadge,
  FilePreviewModal,
} from '@/components/compliance-documents';
import { Button } from '@/components/ui/button';
import { ActionIcon, Tooltip } from 'rizzui';
import {
  PiTrash,
  PiCheckCircle,
  PiXCircle,
  PiFile,
  PiWarning,
} from 'react-icons/pi';
import PencilIcon from '@/components/icons/pencil';
import { useTranslations, useLocale } from 'next-intl';
import { format, differenceInDays, isPast } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import cn from '@/utils/class-names';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import RejectDocumentModal from '@/app/shared/compliance-documents/modal/reject-document';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';
import { TFile } from '@/data/api/helper/fahrschule/upload';

interface ComplianceDocumentsTableProps {
  documents: TComplianceDocument[];
  onEdit: (document: TComplianceDocument) => void;
  onDelete: (id: string) => void;
  onVerify: (id: string) => void;
  isLoading?: boolean;
  studentId: string;
}

export default function ComplianceDocumentsTable({
  documents,
  onEdit,
  onDelete,
  onVerify,
  isLoading,
  studentId,
}: ComplianceDocumentsTableProps) {
  const t = useTranslations('compliance');
  const locale = useLocale();
  const { openModal, closeModal } = useStackedModal();
  const dateLocale = locale === 'de' ? de : enUS;

  const formatDate = useCallback(
    (date: string | null | undefined) => {
      if (!date) return '-';
      try {
        return format(new Date(date), 'dd.MM.yyyy', { locale: dateLocale });
      } catch {
        return '-';
      }
    },
    [dateLocale]
  );

  const getExpiryWarning = useCallback(
    (expiryDate: string | null | undefined) => {
      if (!expiryDate) return null;
      try {
        const date = new Date(expiryDate);
        const daysUntilExpiry = differenceInDays(date, new Date());

        if (isPast(date)) {
          return { type: 'expired' as const, days: Math.abs(daysUntilExpiry) };
        }
        if (daysUntilExpiry <= 30) {
          return { type: 'warning' as const, days: daysUntilExpiry };
        }
        return null;
      } catch {
        return null;
      }
    },
    []
  );

  const handleReject = useCallback(
    (document: TComplianceDocument) => {
      openModal(
        <RejectDocumentModal
          studentId={studentId}
          document={document}
          onClose={closeModal}
        />,
        {
          size: 'md',
          className: 'max-w-md',
        }
      );
    },
    [openModal, closeModal, studentId]
  );

  const handleDelete = useCallback(
    (document: TComplianceDocument) => {
      openModal(
        <DeleteConfirmationModal
          title={t('modal.deleteTitle')}
          description={t('modal.deleteDescription', {
            type: document.document_type_name || document.document_type,
          })}
          itemName={document.document_type_name || document.document_type}
          onConfirm={async () => {
            onDelete(document.id);
            closeModal();
          }}
          onClose={closeModal}
        />,
        {
          size: 'md',
          isDismissible: true,
          isOpen: true,
        }
      );
    },
    [openModal, closeModal, onDelete, t]
  );

  const openFilePreview = useCallback(
    (file: TFile) => {
      openModal(<FilePreviewModal file={file} onClose={closeModal} />, {
        className: 'max-w-[1200px]',
      });
    },
    [openModal, closeModal]
  );

  const columns: ColumnType<TComplianceDocument>[] = React.useMemo(
    () => [
      {
        title: <HeaderCell title={t('table.type')} />,
        dataIndex: 'document_type',
        key: 'document_type',
        width: 200,
        render: (_, row) => (
          <div>
            <span className="font-medium text-gray-900">
              {row.document_type_name ||
                DOCUMENT_TYPE_LABELS[row.document_type]?.[
                  locale as 'de' | 'en'
                ] ||
                row.document_type}
            </span>
            {row.issuer_name && (
              <p className="text-xs text-gray-500">{row.issuer_name}</p>
            )}
          </div>
        ),
      },
      {
        title: <HeaderCell title={t('table.issueDate')} />,
        dataIndex: 'issue_date',
        key: 'issue_date',
        width: 120,
        render: (value) => (
          <span className="text-gray-600">
            {formatDate(value as string | null)}
          </span>
        ),
      },
      {
        title: <HeaderCell title={t('table.expiryDate')} />,
        dataIndex: 'expiry_date',
        key: 'expiry_date',
        width: 140,
        render: (value) => {
          const expiryWarning = getExpiryWarning(value as string | null);
          return (
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'text-gray-600',
                  expiryWarning?.type === 'expired' && 'text-red-600',
                  expiryWarning?.type === 'warning' && 'text-amber-600'
                )}
              >
                {formatDate(value as string | null)}
              </span>
              {expiryWarning && (
                <Tooltip
                  size="sm"
                  placement="top"
                  color="invert"
                  content={() =>
                    expiryWarning.type === 'expired'
                      ? t('table.expiredDaysAgo', { days: expiryWarning.days })
                      : t('table.expiresInDays', { days: expiryWarning.days })
                  }
                >
                  <PiWarning
                    className={cn(
                      'h-4 w-4',
                      expiryWarning.type === 'expired'
                        ? 'text-red-500'
                        : 'text-amber-500'
                    )}
                  />
                </Tooltip>
              )}
            </div>
          );
        },
      },
      {
        title: <HeaderCell title={t('table.status')} />,
        dataIndex: 'status',
        key: 'status',
        width: 150,
        render: (_, row) => (
          <div className="flex flex-col gap-1">
            <ComplianceStatusBadge
              status={row.status}
              statusName={row.status_name}
            />
            {row.status === 'REJECTED' && row.rejection_reason && (
              <Tooltip
                size="sm"
                placement="top"
                color="invert"
                content={() => row.rejection_reason}
              >
                <span className="cursor-help text-xs text-red-500 underline decoration-dotted">
                  {t('table.viewReason')}
                </span>
              </Tooltip>
            )}
          </div>
        ),
      },
      {
        title: <HeaderCell title={t('table.file')} />,
        dataIndex: 'file',
        key: 'file',
        width: 100,
        render: (_, row) =>
          row.file ? (
            <Button
              variant="text"
              size="sm"
              className="p-1 text-primary hover:underline"
              onClick={() => openFilePreview(row.file!)}
            >
              <PiFile className="mr-1 h-4 w-4" />
              {t('table.view')}
            </Button>
          ) : (
            <span className="text-gray-400">-</span>
          ),
      },
      {
        title: <HeaderCell title={t('table.actions')} align="right" />,
        dataIndex: 'actions',
        key: 'actions',
        width: 140,
        render: (_, row) => {
          // Allow verify/reject for any pending document (not already verified/rejected/expired)
          const isPending =
            row.status === 'PENDING_VERIFICATION' ||
            row.status === 'PENDING_SUBMISSION';

          return (
            <div className="flex items-center justify-end gap-1">
              {isPending && (
                <>
                  <Tooltip
                    content={() => t('actions.verify')}
                    placement="top"
                    className="text-xs"
                  >
                    <ActionIcon
                      size="sm"
                      variant="outline"
                      color="success"
                      onClick={() => onVerify(row.id)}
                    >
                      <PiCheckCircle className="h-4 w-4" />
                    </ActionIcon>
                  </Tooltip>
                  <Tooltip
                    content={() => t('actions.reject')}
                    placement="top"
                    className="text-xs"
                  >
                    <ActionIcon
                      size="sm"
                      variant="outline"
                      color="danger"
                      onClick={() => handleReject(row)}
                    >
                      <PiXCircle className="h-4 w-4" />
                    </ActionIcon>
                  </Tooltip>
                </>
              )}
              <Tooltip
                content={() => t('actions.edit')}
                placement="top"
                className="text-xs"
              >
                <ActionIcon
                  size="sm"
                  variant="outline"
                  onClick={() => onEdit(row)}
                >
                  <PencilIcon className="h-4 w-4" />
                </ActionIcon>
              </Tooltip>
              <Tooltip
                content={() => t('actions.delete')}
                placement="top"
                className="text-xs"
              >
                <ActionIcon
                  size="sm"
                  variant="outline"
                  color="danger"
                  onClick={() => handleDelete(row)}
                >
                  <PiTrash className="h-4 w-4" />
                </ActionIcon>
              </Tooltip>
            </div>
          );
        },
      },
    ],
    [
      t,
      locale,
      formatDate,
      getExpiryWarning,
      openFilePreview,
      onVerify,
      handleReject,
      onEdit,
      handleDelete,
    ]
  );

  const columnMinWidth = columns.reduce(
    (acc: number, col: any) => acc + (col.width || 0),
    0
  );

  return (
    <div className="table-wrapper max-w-full flex-grow">
      <ControlledTable
        isLoading={isLoading}
        data={documents}
        // @ts-ignore - Column type generic mismatch with DefaultRecordType
        columns={columns}
        scroll={{ x: columnMinWidth }}
        variant="classic"
        className="text-sm"
        rowKey={(record) => record.id}
      />
    </div>
  );
}
