'use client';

import React, { useMemo } from 'react';
import { useQuery } from 'react-query';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import { Skeleton } from '@/components/ui/skeleton';
import DateCell from '@/components/ui/date-cell';
import { TStudent } from 'store/fs-manager/types';
import {
  TStudentDocument,
  TStudentDocumentStatus,
} from '@/types/document-templates';
import { QUERY_KEYS } from '@/config/query-config';
import studentApi from '@/data/api/fs-manager/students-api';
import { HiOutlineEye, HiOutlineDownload, HiOutlineX } from 'react-icons/hi';
import { IoDocumentTextOutline } from 'react-icons/io5';
import { PiFilePdf } from 'react-icons/pi';
import { Empty } from '@/components/ui/empty';
import { useCommonTranslation } from '@/hooks/use-translation';
import type { CommonTranslationFn } from '@/types/i18n';

interface StudentDocumentsModalProps {
  student: TStudent;
  onClose: () => void;
}

function getStatusBadge(
  status: TStudentDocumentStatus,
  t: CommonTranslationFn
) {
  switch (status) {
    case TStudentDocumentStatus.GENERATED:
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">
            {t('studentDocuments.status.generated')}
          </Text>
        </div>
      );
    case TStudentDocumentStatus.SIGNED:
      return (
        <div className="flex items-center">
          <Badge color="info" renderAsDot />
          <Text className="ms-2 font-medium text-blue-dark">
            {t('studentDocuments.status.signed')}
          </Text>
        </div>
      );
    case TStudentDocumentStatus.COMPLETED:
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">
            {t('studentDocuments.status.completed')}
          </Text>
        </div>
      );
    case TStudentDocumentStatus.DRAFT:
      return (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">
            {t('studentDocuments.status.draft')}
          </Text>
        </div>
      );
    case TStudentDocumentStatus.ARCHIVED:
      return (
        <div className="flex items-center">
          <Badge color="secondary" renderAsDot />
          <Text className="ms-2 font-medium text-gray-600">
            {t('studentDocuments.status.archived')}
          </Text>
        </div>
      );
    case TStudentDocumentStatus.EXPIRED:
      return (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">
            {t('studentDocuments.status.expired')}
          </Text>
        </div>
      );
    default:
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">{status}</Text>
        </div>
      );
  }
}

const StudentDocumentsModal: React.FC<StudentDocumentsModalProps> = ({
  student,
  onClose,
}) => {
  const { t } = useCommonTranslation();

  const {
    data: documentsResponse,
    isLoading,
    error,
  } = useQuery(
    [QUERY_KEYS.STUDENT_DOCUMENTS, student.id],
    () => studentApi.getDocuments(student.id),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
    }
  );

  // Extract documents array safely
  const documents: TStudentDocument[] = Array.isArray(documentsResponse?.data)
    ? documentsResponse?.data || []
    : [];

  const groupedDocuments = useMemo(() => {
    const groups: { [key: string]: TStudentDocument[] } = {};

    // Ensure documents is an array before using forEach
    if (Array.isArray(documents)) {
      documents.forEach((doc) => {
        const type = doc.document_type || 'OTHER';
        if (!groups[type]) {
          groups[type] = [];
        }
        groups[type].push(doc);
      });
    }

    return groups;
  }, [documents]);

  const handleViewDocument = (document: TStudentDocument) => {
    // TODO: Implement document viewing functionality
    console.log('View document:', document);
  };

  const handleDownloadDocument = (document: TStudentDocument) => {
    // TODO: Implement document download functionality
    console.log('Download document:', document);
  };

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between border-b pb-3">
        <div>
          <Text className="text-2xl font-bold">
            {t('studentDocuments.title')}
          </Text>
          <Text className="text-md text-gray-600">
            {student.first_name} {student.last_name}
          </Text>
        </div>
        <Button
          variant="outline"
          onClick={onClose}
          className="flex items-center gap-2"
        >
          <HiOutlineX className="h-4 w-4" />
        </Button>
      </div>

      {/* Content */}
      <div className="max-h-[calc(90vh-120px)] overflow-y-auto p-6">
        {error ? (
          <div className="flex flex-col items-center justify-center py-8">
            <Text className="text-red-600">
              {t('studentDocuments.failedToLoadDocuments')}
            </Text>
          </div>
        ) : isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="h-4 w-48" />
                <div className="space-y-2">
                  {[...Array(2)].map((_, docIndex) => (
                    <div
                      key={docIndex}
                      className="flex items-center justify-between rounded-lg border p-4"
                    >
                      <div className="flex items-center space-x-3">
                        <Skeleton className="h-8 w-8 rounded" />
                        <div className="space-y-1">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3 w-24" />
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Skeleton className="h-6 w-16" />
                        <Skeleton className="h-8 w-8" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : documents.length === 0 ? (
          <div className="py-8">
            <Empty
              image={
                <IoDocumentTextOutline className="mx-auto h-16 w-16 text-gray-400" />
              }
              text={t('studentDocuments.noDocumentsFound')}
              textClassName="text-gray-600"
            />
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedDocuments).map(([documentType, docs]) => (
              <div key={documentType} className="space-y-3">
                <div className="flex items-center space-x-2">
                  <IoDocumentTextOutline className="h-5 w-5 text-gray-500" />
                  <Text className="font-semibold text-gray-900">
                    {documentType}
                  </Text>
                  <Badge color="secondary" variant="flat" size="sm">
                    {docs.length}
                  </Badge>
                </div>
                <div className="space-y-2">
                  {docs.map((document) => (
                    <div
                      key={document.id}
                      className="flex items-center justify-between rounded-lg border border-gray-200 p-4 transition-colors hover:border-gray-300"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0">
                          <PiFilePdf className="h-8 w-8 text-red-500" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <Text className="truncate font-medium text-gray-900">
                            {document.document_name}
                          </Text>
                          <div className="mt-1 flex items-center space-x-4">
                            {getStatusBadge(document.status, t)}
                            {document.generated_at && (
                              <Text className="text-sm text-gray-500">
                                {t('studentDocuments.generatedOn')}{' '}
                                <DateCell
                                  date={document.generated_at}
                                  hideTime
                                />
                              </Text>
                            )}
                            {document.expires_at && (
                              <Text className="text-sm text-gray-500">
                                {t('studentDocuments.expiresOn')}{' '}
                                <DateCell date={document.expires_at} hideTime />
                              </Text>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Tooltip
                          content={() => t('studentDocuments.viewDocument')}
                          placement="top"
                          color="invert"
                        >
                          <ActionIcon
                            size="sm"
                            variant="outline"
                            className="hover:!border-primary hover:text-primary"
                            onClick={() => handleViewDocument(document)}
                          >
                            <HiOutlineEye className="h-4 w-4" />
                          </ActionIcon>
                        </Tooltip>
                        {document.pdf_file_id && (
                          <Tooltip
                            content={() =>
                              t('studentDocuments.downloadDocument')
                            }
                            placement="top"
                            color="invert"
                          >
                            <ActionIcon
                              size="sm"
                              variant="outline"
                              className="hover:!border-primary hover:text-primary"
                              onClick={() => handleDownloadDocument(document)}
                            >
                              <HiOutlineDownload className="h-4 w-4" />
                            </ActionIcon>
                          </Tooltip>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default StudentDocumentsModal;
