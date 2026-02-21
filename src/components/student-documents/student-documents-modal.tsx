'use client';

import React, { useMemo, useCallback, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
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
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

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
  const { showError } = useFeedbackModal();
  const t = useTranslations('forms');
  const tCommon = useTranslations('common');

  const [generatingDocuments, setGeneratingDocuments] = useState<Set<string>>(
    new Set()
  );
  const [isAutoGenerating, setIsAutoGenerating] = useState(false);

  // Track the currently viewed document for refresh after signing
  const currentViewedDocumentRef = useRef<TStudentDocument | null>(null);

  const {
    data: documentsResponse,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: [QUERY_KEYS.STUDENT_DOCUMENTS, student.id],
    queryFn: () => studentApi.getDocuments(student.id),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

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
  // Note: COST_ESTIMATE is excluded as it should only be created from finSuite
  const missingDocumentTypes = useMemo(() => {
    if (!availableDocumentTypes.length) return [];

    const existingDocumentTypes = new Set(
      documents.map((doc) => doc.document_type?.toLowerCase())
    );

    return availableDocumentTypes.filter(
      (docType) =>
        !existingDocumentTypes.has(docType.value?.toLowerCase()) &&
        docType.value?.toUpperCase() !== 'COST_ESTIMATE'
    );
  }, [availableDocumentTypes, documents]);

  // Count documents that need signatures
  // A document needs signatures if required_signatures_count > completed_signatures_count
  // Archived documents should NEVER be counted as needing signatures
  // Uses signature counts for accurate counting:
  // - required_signatures_count: Total signatures needed from users (student, guardians)
  // - completed_signatures_count: Signatures already collected
  // - Documents with only drivingSchool placeholders have required_signatures_count = 0
  const documentsNeedingSignature = useMemo(() => {
    return documents.filter((doc) => {
      // Check if document is archived - either by archived_at timestamp OR by ARCHIVED status
      const isArchived = Boolean(doc.archived_at) || doc.status === 'ARCHIVED';
      if (isArchived) return false;
      // Use signature counts for accurate determination
      const requiredCount =
        doc.required_signatures_count ?? (doc.signature_required ? 1 : 0);
      const completedCount =
        doc.completed_signatures_count ??
        (doc.status === 'SIGNED' ? requiredCount : 0);
      return requiredCount > 0 && completedCount < requiredCount;
    }).length;
  }, [documents]);

  // Check if a document can still be signed based on its current status
  const checkDocumentCanBeSigned = useCallback(
    async (documentId: string): Promise<boolean> => {
      try {
        const response = await studentApi.getSignatureStatus(
          student.id,
          documentId
        );
        const status = response.data.data;

        // Check if there are any pending signatures
        const hasPendingSignatures =
          (status.student.required && !status.student.signed) ||
          (status.guardian1.required && !status.guardian1.signed) ||
          (status.guardian2.required && !status.guardian2.signed);

        return hasPendingSignatures;
      } catch (error) {
        console.error('Failed to check signature status:', error);
        return false;
      }
    },
    [student.id]
  );

  const handleViewDocument = async (document: TStudentDocument) => {
    if (!document.pdf_file_id) {
      showError(t('studentDocuments.noFileForViewing'), {
        title: tCommon('error'),
      });
      return;
    }

    try {
      const documentUrl = await filesApi.viewFile(document.pdf_file_id);

      // Store the currently viewed document
      currentViewedDocumentRef.current = document;

      // Determine if document can be signed using signature counts
      // Archived documents can NEVER be signed
      const isArchived =
        Boolean(document.archived_at) || document.status === 'ARCHIVED';
      const requiredCount = isArchived
        ? 0
        : document.required_signatures_count ??
          (document.signature_required ? 1 : 0);
      const completedCount =
        document.completed_signatures_count ??
        (document.status === 'SIGNED' ? requiredCount : 0);
      const canBeSigned =
        !isArchived && requiredCount > 0 && completedCount < requiredCount;

      // Callback to refresh document URL (called after signing)
      const onRefreshDocument = async (): Promise<string | null> => {
        const currentDoc = currentViewedDocumentRef.current;
        if (!currentDoc?.pdf_file_id) return null;

        try {
          // Refetch the document list to get updated document data
          const refreshedResponse = await studentApi.getDocuments(student.id);
          const refreshedData = refreshedResponse?.data;
          const actualData =
            refreshedData &&
            typeof refreshedData === 'object' &&
            'data' in refreshedData
              ? (refreshedData as any).data
              : refreshedData;

          const refreshedDocuments: TStudentDocument[] =
            actualData &&
            typeof actualData === 'object' &&
            'documents' in actualData &&
            Array.isArray(actualData.documents)
              ? (actualData.documents as TStudentDocument[])
              : Array.isArray(refreshedData)
              ? (refreshedData as TStudentDocument[])
              : [];

          // Find the updated document
          const updatedDoc = refreshedDocuments.find(
            (d) => d.id === currentDoc.id
          );
          if (updatedDoc?.pdf_file_id) {
            // Update the ref with new document data
            currentViewedDocumentRef.current = updatedDoc;
            // Get the new URL
            const newUrl = await filesApi.viewFile(updatedDoc.pdf_file_id);
            return newUrl;
          }
          return null;
        } catch (error) {
          console.error('Failed to refresh document:', error);
          return null;
        }
      };

      // Callback to check if document can still be signed
      const checkCanBeSigned = async (): Promise<boolean> => {
        const currentDoc = currentViewedDocumentRef.current;
        if (!currentDoc) return false;
        return checkDocumentCanBeSigned(currentDoc.id);
      };

      openModal(
        <DocumentViewerModal
          onClose={() => {
            currentViewedDocumentRef.current = null;
            closeModal();
          }}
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
          onRefreshDocument={onRefreshDocument}
          checkCanBeSigned={checkCanBeSigned}
        />,
        { size: '5xl', className: 'max-w-[1640px]' }
      );
    } catch (error: any) {
      console.error('Failed to open document:', error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        t('studentDocuments.failedToOpenDocument');
      showError(errorMessage, { title: tCommon('error') });
    }
  };

  const handleDownloadDocument = async (document: TStudentDocument) => {
    if (!document.pdf_file_id) {
      showError(t('studentDocuments.noFileForDownload'), {
        title: tCommon('error'),
      });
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
      showError(errorMessage, { title: tCommon('error') });
    }
  };

  const handleSignDocument = (document: TStudentDocument) => {
    openModal(
      <DocumentSignatureModal
        onClose={closeModal}
        document={document}
        student={student}
        onSuccess={async (signedDocument) => {
          // Close only the signature modal
          closeModal();

          // Update the current viewed document ref with the signed document
          if (currentViewedDocumentRef.current?.id === document.id) {
            currentViewedDocumentRef.current = signedDocument;
          }

          // Refetch documents to update the list
          await refetch();

          // If the viewer modal is open, close and reopen it with fresh data
          if (currentViewedDocumentRef.current?.id === document.id) {
            const newPdfFileId = signedDocument.pdf_file_id;
            if (newPdfFileId) {
              try {
                // Close the current viewer modal
                closeModal();

                // Small delay to ensure modal closes cleanly
                await new Promise((resolve) => setTimeout(resolve, 100));

                // Re-open with the updated document
                handleViewDocument(signedDocument);
              } catch (error) {
                console.error('Failed to refresh viewer:', error);
                // Fallback: just close everything and refetch
                closeModal();
              }
            }
          }
        }}
      />,
      { size: '3xl', noPadding: true }
    );
  };

  // Helper function to actually generate the document
  const executeDocumentGeneration = async (
    documentType: TDocumentType,
    variablesData?: Record<string, any>
  ) => {
    // Add this document to the generating set
    setGeneratingDocuments((prev) => new Set(prev).add(documentType.value));

    try {
      // Use the new API structure: studentId, documentType, and optional variablesData
      await studentApi.generateDocument(
        student.id,
        documentType.value,
        variablesData
      );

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
        // Use feedback modal for other status codes
        showError(
          typeof errorMessage === 'string'
            ? errorMessage
            : `Failed to generate ${documentType.label}: ${JSON.stringify(
                errorMessage
              )}`,
          { title: tCommon('error') }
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

  const handleGenerateDocument = async (documentType: TDocumentType) => {
    // Generate document directly
    // Note: COST_ESTIMATE documents are created from finSuite, not from student documents
    await executeDocumentGeneration(documentType);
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
        });
      } else {
        // Use feedback modal for other status codes
        showError(
          typeof errorMessage === 'string'
            ? errorMessage
            : `Failed to auto-generate documents: ${JSON.stringify(
                errorMessage
              )}`,
          { title: tCommon('error') }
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
