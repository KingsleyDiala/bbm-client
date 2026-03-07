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
import DocumentGenerationModal from './document-generation-modal';
import GenerateMissingDocsModal from './generate-missing-docs-modal';
import RegenerateAllDocsModal from './regenerate-all-docs-modal';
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
  template_id?: string;
  is_active?: boolean;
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

  const [isGenerating, setIsGenerating] = useState(false);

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
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  // Extract documents and available document types from enhanced response
  const apiResponse = documentsResponse?.data;
  const actualData =
    apiResponse && typeof apiResponse === 'object' && 'data' in apiResponse
      ? (apiResponse as any).data
      : apiResponse;

  const documents: TStudentDocument[] =
    actualData &&
    typeof actualData === 'object' &&
    'documents' in actualData &&
    Array.isArray(actualData.documents)
      ? (actualData.documents as TStudentDocument[])
      : Array.isArray(apiResponse)
      ? (apiResponse as TStudentDocument[])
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

  // Find missing document types (excluding COST_ESTIMATE)
  const missingDocumentTypes = useMemo(() => {
    if (!availableDocumentTypes.length) return [];
    const existingDocumentTypes = new Set(
      documents.map((doc) => doc.document_type?.toLowerCase())
    );
    return availableDocumentTypes.filter(
      (docType) =>
        !existingDocumentTypes.has(docType.value?.toLowerCase()) &&
        !['COST_ESTIMATE', 'EXCUSE_LETTER', 'EXAM_APPLICATION', 'TRAINING_CERTIFICATE'].includes(
          docType.value?.toUpperCase()
        )
    );
  }, [availableDocumentTypes, documents]);

  // Count active (non-archived) documents
  const activeDocumentCount = useMemo(() => {
    return documents.filter(
      (doc) => !doc.archived_at && doc.status !== 'ARCHIVED'
    ).length;
  }, [documents]);

  // Count documents that need signatures
  const documentsNeedingSignature = useMemo(() => {
    return documents.filter((doc) => {
      const isArchived = Boolean(doc.archived_at) || doc.status === 'ARCHIVED';
      if (isArchived) return false;
      const requiredCount =
        doc.required_signatures_count ?? (doc.signature_required ? 1 : 0);
      const completedCount =
        doc.completed_signatures_count ??
        (doc.status === 'SIGNED' ? requiredCount : 0);
      return requiredCount > 0 && completedCount < requiredCount;
    }).length;
  }, [documents]);

  const checkDocumentCanBeSigned = useCallback(
    async (documentId: string): Promise<boolean> => {
      try {
        const response = await studentApi.getSignatureStatus(
          student.id,
          documentId
        );
        const status = response.data.data;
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
      currentViewedDocumentRef.current = document;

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

      const onRefreshDocument = async (): Promise<string | null> => {
        const currentDoc = currentViewedDocumentRef.current;
        if (!currentDoc?.pdf_file_id) return null;

        try {
          const refreshedResponse = await studentApi.getDocuments(student.id);
          const refreshedData = refreshedResponse?.data;
          const innerData =
            refreshedData &&
            typeof refreshedData === 'object' &&
            'data' in refreshedData
              ? (refreshedData as any).data
              : refreshedData;

          const refreshedDocuments: TStudentDocument[] =
            innerData &&
            typeof innerData === 'object' &&
            'documents' in innerData &&
            Array.isArray(innerData.documents)
              ? (innerData.documents as TStudentDocument[])
              : Array.isArray(refreshedData)
              ? (refreshedData as TStudentDocument[])
              : [];

          const updatedDoc = refreshedDocuments.find(
            (d) => d.id === currentDoc.id
          );
          if (updatedDoc?.pdf_file_id) {
            currentViewedDocumentRef.current = updatedDoc;
            const newUrl = await filesApi.viewFile(updatedDoc.pdf_file_id);
            return newUrl;
          }
          return null;
        } catch (error) {
          console.error('Failed to refresh document:', error);
          return null;
        }
      };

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
          closeModal();

          if (currentViewedDocumentRef.current?.id === document.id) {
            currentViewedDocumentRef.current = signedDocument;
          }

          await refetch();

          if (currentViewedDocumentRef.current?.id === document.id) {
            const newPdfFileId = signedDocument.pdf_file_id;
            if (newPdfFileId) {
              try {
                closeModal();
                await new Promise((resolve) => setTimeout(resolve, 100));
                handleViewDocument(signedDocument);
              } catch (error) {
                console.error('Failed to refresh viewer:', error);
                closeModal();
              }
            }
          }
        }}
      />,
      { size: '3xl', noPadding: true }
    );
  };

  // Handle generating missing documents
  const handleGenerateMissing = async (selectedTypes: string[]) => {
    if (selectedTypes.length === 0) return;

    setIsGenerating(true);
    closeModal();

    try {
      await studentApi.autoGenerateAllDocuments(student.id, selectedTypes);
      toast.success(
        t('studentDocuments.generateSuccess', {
          count: selectedTypes.length,
        })
      );
      refetch();
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        t('studentDocuments.autoGenerateDocumentsFailed');

      if (error?.response?.status === 400) {
        showAlert({
          title: t('studentDocuments.documentGenerationFailed'),
          description:
            typeof errorMessage === 'string'
              ? errorMessage
              : JSON.stringify(errorMessage),
        });
      } else {
        showError(
          typeof errorMessage === 'string'
            ? errorMessage
            : JSON.stringify(errorMessage),
          { title: tCommon('error') }
        );
      }
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle regenerating documents
  const handleRegenerateDocuments = async (selectedTemplateIds: string[]) => {
    if (selectedTemplateIds.length === 0) return;

    setIsGenerating(true);
    closeModal();

    try {
      await studentApi.regenerateDocuments(student.id, selectedTemplateIds);
      toast.success(
        t('studentDocuments.regenerateSuccess', {
          count: selectedTemplateIds.length,
        })
      );
      refetch();
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        t('studentDocuments.autoGenerateDocumentsFailed');

      if (error?.response?.status === 400) {
        showAlert({
          title: t('studentDocuments.documentGenerationFailed'),
          description:
            typeof errorMessage === 'string'
              ? errorMessage
              : JSON.stringify(errorMessage),
        });
      } else {
        showError(
          typeof errorMessage === 'string'
            ? errorMessage
            : JSON.stringify(errorMessage),
          { title: tCommon('error') }
        );
      }
    } finally {
      setIsGenerating(false);
    }
  };

  // Open the main generation options modal
  const handleOpenGenerationModal = () => {
    openModal(
      <DocumentGenerationModal
        onClose={closeModal}
        missingDocumentTypes={missingDocumentTypes}
        existingDocumentCount={activeDocumentCount}
        onSelectGenerateMissing={() => {
          openModal(
            <GenerateMissingDocsModal
              onClose={closeModal}
              missingDocumentTypes={missingDocumentTypes}
              onGenerate={handleGenerateMissing}
              isGenerating={isGenerating}
            />,
            { size: 'lg' }
          );
        }}
        onSelectRegenerateAll={() => {
          openModal(
            <RegenerateAllDocsModal
              onClose={closeModal}
              existingDocuments={documents}
              availableDocumentTypes={availableDocumentTypes}
              onRegenerate={handleRegenerateDocuments}
              isRegenerating={isGenerating}
            />,
            { size: 'lg' }
          );
        }}
      />,
      { size: 'md' }
    );
  };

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
                  {t('studentDocuments.generationInProgress')}
                </p>
              </div>
            </div>
          </div>
        )}

        <ModalHeader
          student={student}
          isGenerating={isGenerating}
          documentsNeedingSignature={documentsNeedingSignature}
          onClose={onClose}
          onOpenGenerationModal={handleOpenGenerationModal}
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
