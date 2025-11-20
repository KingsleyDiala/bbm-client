'use client';

import React, { useMemo } from 'react';
import { useQuery } from 'react-query';
import { TStudent } from 'store/fs-manager/types';
import { TStudentDocument } from '@/types/document-templates';
import { QUERY_KEYS } from '@/config/query-config';
import studentApi from '@/data/api/fs-manager/students-api';
import filesApi from '@/data/api/fs-manager/files-api';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useAlert } from '@/hooks/use-alert';
import DocumentViewerModal from '@/components/ui/document-viewer-modal';
import DocumentSignatureModal from '@/components/student-documents/document-signature-modal';
import ModalHeader from './modal-header';
import DocumentList from './document-list';
import { useTranslations } from 'next-intl';
import Spinner from '@/components/ui/spinner';

interface StudentDocumentsModalProps {
  student: TStudent;
  onClose: () => void;
}

interface TDocumentType {
  value: string;
  label: string;
  description: string;
  template_id?: string; // Optional for backward compatibility
  is_active?: boolean; // Optional - indicates if template is active
}

const StudentDocumentsModal: React.FC<StudentDocumentsModalProps> = ({
  student,
  onClose,
}) => {
  const { openModal, closeModal } = useStackedModal();
  const showAlert = useAlert();
  const t = useTranslations('forms');
  const tCommon = useTranslations('common');

  const [generatingDocuments, setGeneratingDocuments] = useState<Set<string>>(
    new Set()
  );
  const [isAutoGenerating, setIsAutoGenerating] = useState(false);

  const {
    data: documentsResponse,
    isLoading,
    error,
    refetch,
  } = useQuery(
    [QUERY_KEYS.STUDENT_DOCUMENTS, student.id],
    () => studentApi.getDocuments(student.id),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
    }
  );

  // Extract documents and available document types from enhanced response
  // The API response has a double-nested structure: documentsResponse.data.data
  const apiResponse = documentsResponse?.data;
  const actualData =
    apiResponse && typeof apiResponse === 'object' && 'data' in apiResponse
      ? (apiResponse as any).data
      : apiResponse;

  // Handle both new enhanced format and old format for backward compatibility
  const documents: TStudentDocument[] =
    actualData &&
    typeof actualData === 'object' &&
    'documents' in actualData &&
    Array.isArray(actualData.documents)
      ? (actualData.documents as TStudentDocument[])
      : Array.isArray(apiResponse)
      ? (apiResponse as TStudentDocument[]) // Fallback for old API format
      : [];

  const availableDocumentTypes: TDocumentType[] =
    actualData &&
    typeof actualData === 'object' &&
    'availableDocumentTypes' in actualData &&
    Array.isArray(actualData.availableDocumentTypes)
      ? (actualData.availableDocumentTypes as TDocumentType[])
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

  // Find missing document types for generation dropdown
  const missingDocumentTypes = useMemo(() => {
    if (!availableDocumentTypes.length) return [];

    const existingDocumentTypes = new Set(
      documents.map((doc) => doc.document_type?.toLowerCase())
    );

    return availableDocumentTypes.filter(
      (docType) => !existingDocumentTypes.has(docType.value?.toLowerCase())
    );
  }, [availableDocumentTypes, documents]);

  // Count documents that need signatures
  const documentsNeedingSignature = useMemo(() => {
    return documents.filter(
      (doc) =>
        doc.signature_required && doc.status === 'GENERATED' && !doc.signed_at
    ).length;
  }, [documents]);

  const handleViewDocument = async (document: TStudentDocument) => {
    if (!document.pdf_file_id) {
      toast.error(t('studentDocuments.noFileForViewing'));
      return;
    }

    try {
      const documentUrl = await filesApi.viewFile(document.pdf_file_id);

      // Determine if document can be signed
      const canBeSigned =
        document.signature_required &&
        document.status === 'GENERATED' &&
        !document.signed_at;

      openModal(
        <DocumentViewerModal
          onClose={closeModal}
          documentUrl={documentUrl}
          documentName={document.document_name}
          mimeType="application/pdf"
          onDownload={() => handleDownloadDocument(document)}
          onSign={
            canBeSigned
              ? () => {
                  handleSignDocument(document);
                }
              : undefined
          }
          canBeSigned={canBeSigned}
        />,
        { size: '5xl', className: 'max-w-[1640px]' }
      );
    } catch (error: any) {
      console.error('Failed to open document:', error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        t('studentDocuments.failedToOpenDocument');
      toast.error(
        `${t('studentDocuments.failedToOpenDocument')}: ${errorMessage}`
      );
    }
  };

  const handleDownloadDocument = async (document: TStudentDocument) => {
    if (!document.pdf_file_id) {
      toast.error(t('studentDocuments.noFileForDownload'));
      return;
    }

    try {
      await filesApi.downloadFile(document.pdf_file_id, document.document_name);
      toast.success(
        t('studentDocuments.documentDownloadedSuccessfully', {
          documentName: document.document_name,
        })
      );
    } catch (error: any) {
      console.error('Failed to download document:', error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        t('studentDocuments.failedToDownloadDocument');
      toast.error(
        `${t('studentDocuments.failedToDownloadDocument')}: ${errorMessage}`
      );
    }
  };

  const handleSignDocument = (document: TStudentDocument) => {
    openModal(
      <DocumentSignatureModal
        onClose={closeModal}
        document={document}
        student={student}
        onSuccess={() => {
          refetch();
          closeModal();
        }}
      />,
      { size: '3xl', noPadding: true }
    );
  };

  const handleGenerateDocument = async (documentType: TDocumentType) => {
    // Add this document to the generating set
    setGeneratingDocuments((prev) => new Set(prev).add(documentType.value));

    try {
      // Use the new API structure: studentId and documentType as parameters
      await studentApi.generateDocument(student.id, documentType.value);

      // Show success notification
      toast.success(`Document ${documentType.label} generated successfully`);

      // Refetch documents to update the list
      refetch();
    } catch (error: any) {
      // Extract error message from response with comprehensive fallbacks
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.response?.data ||
        error?.message ||
        error?.toString() ||
        'Failed to generate document';

      const statusCode = error?.response?.status;

      if (statusCode === 400) {
        // Use alert for 400 status codes
        showAlert({
          title: t('studentDocuments.documentGenerationFailed'),
          description:
            typeof errorMessage === 'string'
              ? errorMessage
              : JSON.stringify(errorMessage),
          cancelButton: {
            label: tCommon('close'),
            onClick: () => closeModal(),
          },
        });
      } else {
        // Use toast for other status codes
        toast.error(
          typeof errorMessage === 'string'
            ? errorMessage
            : `Failed to generate ${documentType.label}: ${JSON.stringify(
                errorMessage
              )}`
        );
      }
    } finally {
      // Remove this document from the generating set
      setGeneratingDocuments((prev) => {
        const newSet = new Set(prev);
        newSet.delete(documentType.value);
        return newSet;
      });
    }
  };

  const handleAutoGenerateAll = async () => {
    if (missingDocumentTypes.length === 0) {
      toast('All document types are already generated');
      return;
    }

    setIsAutoGenerating(true);
    // Add all missing document types to the generating set
    setGeneratingDocuments((prev) => {
      const newSet = new Set(prev);
      missingDocumentTypes.forEach((doc) => newSet.add(doc.value));
      return newSet;
    });

    try {
      // Use the enhanced endpoint with selective document generation
      const documentTypesToGenerate = missingDocumentTypes.map(
        (doc) => doc.value
      );
      await studentApi.autoGenerateAllDocuments(
        student.id,
        documentTypesToGenerate
      );

      // Show success notification
      toast.success(
        `${missingDocumentTypes.length} documents generated successfully`
      );

      // Refetch documents to update the list
      refetch();
    } catch (error: any) {
      // Extract error message from response with comprehensive fallbacks
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.response?.data ||
        error?.message ||
        error?.toString() ||
        'Failed to generate documents';

      const statusCode = error?.response?.status;

      if (statusCode === 400) {
        // Use alert for 400 status codes
        showAlert({
          title: t('studentDocuments.autoGenerateDocumentsFailed'),
          description:
            typeof errorMessage === 'string'
              ? errorMessage
              : JSON.stringify(errorMessage),
          actionButton: {
            label: tCommon('close'),
            onClick: () => {},
          },
        });
      } else {
        // Use toast for other status codes
        toast.error(
          typeof errorMessage === 'string'
            ? errorMessage
            : `Failed to auto-generate documents: ${JSON.stringify(
                errorMessage
              )}`
        );
      }
    } finally {
      // Clear all generating documents
      setGeneratingDocuments(new Set());
      setIsAutoGenerating(false);
    }
  };

  // Determine if any generation is in progress
  const isGenerating = isAutoGenerating || generatingDocuments.size > 0;

  return (
    <>
      <div className="relative">
        {/* Overlay spinner when generating */}
        {isGenerating && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-gray-50/80 backdrop-blur-sm">
            <div className="flex flex-col items-center space-y-4">
              <Spinner color="primary" size="lg" />
              <div className="text-center">
                <h3 className="font-semibold text-gray-900">
                  {t('studentDocuments.generating')}
                </h3>
                <p className="text-sm text-gray-600">
                  {isAutoGenerating
                    ? t('studentDocuments.autoGenerateAllInProgress')
                    : t('studentDocuments.generationInProgress')}
                </p>
              </div>
            </div>
          </div>
        )}

        <ModalHeader
          student={student}
          missingDocumentTypes={missingDocumentTypes}
          generatingDocuments={generatingDocuments}
          isAutoGenerating={isAutoGenerating}
          documentsNeedingSignature={documentsNeedingSignature}
          onClose={onClose}
          onGenerateDocument={handleGenerateDocument}
          onAutoGenerateAll={handleAutoGenerateAll}
        />

        <div className="max-h-[calc(90vh-120px)] min-h-[500px] overflow-y-auto p-6">
          <DocumentList
            documents={documents}
            groupedDocuments={groupedDocuments}
            isLoading={isLoading}
            error={error}
            onViewDocument={handleViewDocument}
            onDownloadDocument={handleDownloadDocument}
            onSignDocument={handleSignDocument}
          />
        </div>
      </div>
    </>
  );
};

export default StudentDocumentsModal;
