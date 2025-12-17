'use client';

import React from 'react';
import { Text } from '@/components/ui/text';
import { Skeleton } from '@/components/ui/skeleton';
import { Empty } from '@/components/ui/empty';
import { IoDocumentTextOutline } from 'react-icons/io5';
import { TStudentDocument } from '@/types/document-templates';
import { useCommonTranslation } from '@/hooks/use-translation';
import DocumentTypeGroup from './document-type-group';

interface DocumentListProps {
  documents: TStudentDocument[];
  groupedDocuments: { [key: string]: TStudentDocument[] };
  isLoading: boolean;
  error: any;
  onViewDocument: (document: TStudentDocument) => void;
  onDownloadDocument: (document: TStudentDocument) => void;
  onSignDocument?: (document: TStudentDocument) => void;
}

const DocumentList: React.FC<DocumentListProps> = ({
  documents,
  groupedDocuments,
  isLoading,
  error,
  onViewDocument,
  onDownloadDocument,
  onSignDocument,
}) => {
  const { t } = useCommonTranslation();

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-8">
        <Text className="text-red-600">
          {t('studentDocuments.failedToLoadDocuments')}
        </Text>
      </div>
    );
  }

  if (isLoading) {
    return (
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
    );
  }

  if (documents.length === 0) {
    return (
      <div className="py-12">
        <Empty
          image={
            <IoDocumentTextOutline className="mx-auto h-16 w-16 text-gray-400" />
          }
          text={t('studentDocuments.noDocumentsFound')}
          textClassName="text-gray-600"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {Object.entries(groupedDocuments).map(([documentType, docs]) => (
        <DocumentTypeGroup
          key={documentType}
          documentType={documentType}
          documents={docs}
          onViewDocument={onViewDocument}
          onDownloadDocument={onDownloadDocument}
          onSignDocument={onSignDocument}
        />
      ))}
    </div>
  );
};

export default DocumentList;
