'use client';

import React from 'react';
import { Text } from '@/components/ui/text';
import { ActionIcon } from '@/components/ui/action-icon';
import { Tooltip } from '@/components/ui/tooltip';
import DateCell from '@/components/ui/date-cell';
import { HiOutlineEye, HiOutlineDownload } from 'react-icons/hi';
import { PiFilePdf, PiPenNib, PiArchive } from 'react-icons/pi';
import { TStudentDocument } from '@/types/document-templates';
import { useCommonTranslation } from '@/hooks/use-translation';
import { getStatusBadge } from '@/components/student-documents/document-status-badge';
import { useTranslations } from 'next-intl';
import cn from '@/utils/class-names';

interface DocumentCardProps {
  document: TStudentDocument;
  onView: (document: TStudentDocument) => void;
  onDownload: (document: TStudentDocument) => void;
  onSign?: (document: TStudentDocument) => void;
}

const DocumentCard: React.FC<DocumentCardProps> = ({
  document,
  onView,
  onDownload,
  onSign,
}) => {
  const { t } = useCommonTranslation();
  const tCommon = useTranslations('common');

  // Check if document is archived - either by archived_at timestamp OR by ARCHIVED status
  const isArchived =
    Boolean(document.archived_at) || document.status === 'ARCHIVED';

  // Check if document can be signed using signature counts
  // A document can be signed if required_signatures_count > completed_signatures_count
  // Archived documents can NEVER be signed
  // This correctly accounts for:
  // - Documents that only have drivingSchool placeholders (auto-embedded, not user-signable)
  // - Guardian signatures when student has no guardians
  const requiredCount = isArchived
    ? 0
    : document.required_signatures_count ??
      (document.signature_required ? 1 : 0);
  const completedCount =
    document.completed_signatures_count ??
    (document.status === 'SIGNED' ? requiredCount : 0);
  const canBeSigned =
    !isArchived && requiredCount > 0 && completedCount < requiredCount;

  return (
    <div
      className={cn(
        'flex items-center justify-between rounded-lg border p-4 transition-colors',
        isArchived
          ? 'border-dashed border-gray-300 bg-gray-50 opacity-60'
          : 'border-gray-200 hover:border-primary'
      )}
    >
      <div className="flex items-center space-x-5">
        <div className="flex-shrink-0">
          {isArchived ? (
            <PiArchive className="h-8 w-8 text-gray-400" />
          ) : (
            <PiFilePdf className="h-8 w-8 text-red-500" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <Text
            className={cn(
              'truncate font-medium',
              isArchived ? 'text-gray-500' : 'text-gray-900'
            )}
          >
            {document.document_name}
          </Text>
          <div className="mt-1 flex items-center space-x-5">
            {isArchived ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600">
                <PiArchive className="h-3 w-3" />
                Archived
              </span>
            ) : (
              getStatusBadge(document.status, t)
            )}
            {canBeSigned && !isArchived && (
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">
                <svg
                  className="h-3 w-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                  />
                </svg>
                {tCommon('signature.signatureRequired')}
              </span>
            )}
            {document.generated_at && (
              <div className="flex items-center space-x-1">
                <Text className="text-sm text-gray-500">
                  {t('studentDocuments.generatedOn')}
                </Text>
                <DateCell
                  date={document.generated_at}
                  hideTime
                  className="text-sm text-gray-500"
                />
              </div>
            )}
            {document.expires_at && (
              <div className="flex items-center space-x-1">
                <Text className="text-sm text-gray-500">
                  {t('studentDocuments.expiresOn')}
                </Text>
                <DateCell
                  date={document.expires_at}
                  hideTime
                  className="text-sm text-gray-500"
                />
              </div>
            )}
            {document.signed_at && (
              <div className="flex items-center space-x-1">
                <Text className="text-sm text-gray-500">
                  {t('studentDocuments.signedOn')}
                </Text>
                <DateCell
                  date={document.signed_at}
                  hideTime
                  className="text-sm text-gray-500"
                />
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <Tooltip content={() => ''} placement="top" color="invert">
          <ActionIcon
            variant="outline"
            className="hover:!border-primary hover:text-primary"
            onClick={() => onView(document)}
          >
            <HiOutlineEye className="h-5 w-5" />
          </ActionIcon>
        </Tooltip>
        {document.pdf_file_id && (
          <Tooltip content={() => ''} placement="top" color="invert">
            <ActionIcon
              variant="outline"
              className="hover:!border-primary hover:text-primary"
              onClick={() => onDownload(document)}
            >
              <HiOutlineDownload className="h-5 w-5" />
            </ActionIcon>
          </Tooltip>
        )}
        {canBeSigned && onSign && (
          <Tooltip
            content={() => 'Sign Document'}
            placement="top"
            color="invert"
          >
            <ActionIcon
              variant="outline"
              className="hover:!border-primary hover:text-primary"
              onClick={() => onSign(document)}
            >
              <PiPenNib className="h-5 w-5" />
            </ActionIcon>
          </Tooltip>
        )}
      </div>
    </div>
  );
};

export default DocumentCard;
