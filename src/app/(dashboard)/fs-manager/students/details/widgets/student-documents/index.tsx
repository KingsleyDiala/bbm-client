'use client';

import React, { useMemo, useEffect, useRef, useCallback } from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import { AnimatePresence, motion } from 'framer-motion';
import { TStudent } from 'store/fs-manager/types';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { useTranslations } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import studentApi from '@/data/api/fs-manager/students-api';
import filesApi from '@/data/api/fs-manager/files-api';
import { TStudentDocument } from '@/types/document-templates';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import DocumentViewerModal from '@/components/ui/document-viewer-modal';
import DocumentSignatureModal from '@/components/student-documents/document-signature-modal';
import DocumentList from '@/components/student-documents/document-list';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import toast from 'react-hot-toast';
import { DocumentSignQRModalContent } from '@/components/student-documents/document-sign-qr-modal';
import { Button } from 'rizzui';
import { QrCode } from 'lucide-react';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useCommonTranslation } from '@/hooks/use-translation';

interface StudentDocumentsWidgetProps {
  student?: TStudent;
}

const StudentDocumentsWidget: React.FC<StudentDocumentsWidgetProps> = ({
  student,
}) => {
  const t = useTranslations('forms');
  const { t: commonT } = useCommonTranslation();
  const { showError } = useFeedbackModal();
  const { openModal, closeModal } = useStackedModal();

  const disclosureName = 'student-documents';
  const localStorageKey = 'student-detail-view';

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName,
    false
  );

  // Track the currently viewed document for refresh after signing
  const currentViewedDocumentRef = useRef<TStudentDocument | null>(null);

  // Fetch student documents
  const {
    data: documentsResponse,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: [QUERY_KEYS.STUDENT_DOCUMENTS, student?.id],
    queryFn: () => studentApi.getDocuments(student?.id ?? ''),
    enabled: !!student?.id,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  // Handle error (v5 pattern) - use ref to prevent duplicate toasts
  const hasShownErrorRef = useRef(false);
  useEffect(() => {
    if (error && !hasShownErrorRef.current) {
      hasShownErrorRef.current = true;
      showError(t('studentDocuments.failedToLoadDocuments'), {
        title: commonT('error'),
      });
    }
    if (!error) {
      hasShownErrorRef.current = false;
    }
  }, [error, t, showError, commonT]);

  // Extract documents from enhanced response
  // The API response has a double-nested structure: documentsResponse.data.data
  const documents: TStudentDocument[] = useMemo(() => {
    const apiResponse = documentsResponse?.data;
    const actualData =
      apiResponse && typeof apiResponse === 'object' && 'data' in apiResponse
        ? (apiResponse as any).data
        : apiResponse;

    // Handle both new enhanced format and old format for backward compatibility
    if (
      actualData &&
      typeof actualData === 'object' &&
      'documents' in actualData &&
      Array.isArray(actualData.documents)
    ) {
      return actualData.documents as TStudentDocument[];
    }
    if (Array.isArray(apiResponse)) {
      return apiResponse as TStudentDocument[];
    }
    return [];
  }, [documentsResponse]);

  // Group documents by type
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

  // Calculate document counts (excluding archived documents from signature count)
  // Uses API-provided signature counts which correctly account for:
  // - Template placeholders (student, guardian1, guardian2)
  // - Whether student has guardians (guardian signatures not required if no guardians)
  // - drivingSchool signatures are NOT counted (auto-embedded)
  const documentCounts = useMemo(() => {
    const total = documents.length;
    const signed = documents.filter((d) => d.status === 'SIGNED').length;
    // Only count non-archived documents that actually need user signatures
    // A document needs signature if required_signatures_count > completed_signatures_count
    const needsSignature = documents.filter((d) => {
      // Check if document is archived - either by archived_at timestamp OR by ARCHIVED status
      if (d.archived_at || d.status === 'ARCHIVED') return false;
      // Use API-provided counts (fallback to old logic for backward compatibility)
      const requiredCount =
        d.required_signatures_count ?? (d.signature_required ? 1 : 0);
      const completedCount =
        d.completed_signatures_count ??
        (d.status === 'SIGNED' ? requiredCount : 0);
      return requiredCount > 0 && completedCount < requiredCount;
    }).length;
    return { total, signed, needsSignature };
  }, [documents]);

  // Check if a document can still be signed based on its current status
  const checkDocumentCanBeSigned = useCallback(
    async (documentId: string): Promise<boolean> => {
      if (!student?.id) return false;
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
      } catch (err) {
        console.error('Failed to check signature status:', err);
        return false;
      }
    },
    [student?.id]
  );

  const handleViewDocument = async (document: TStudentDocument) => {
    if (!document.pdf_file_id) {
      showError(t('studentDocuments.noFileForViewing'), {
        title: commonT('error'),
      });
      return;
    }

    try {
      const documentUrl = await filesApi.viewFile(document.pdf_file_id);

      // Store the currently viewed document
      currentViewedDocumentRef.current = document;

      // Determine if document can be signed using signature counts
      // A document can be signed if required_signatures_count > completed_signatures_count
      // Archived documents can NEVER be signed
      // Check if document is archived - either by archived_at timestamp OR by ARCHIVED status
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
        if (!currentDoc?.pdf_file_id || !student?.id) return null;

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
        } catch (err) {
          console.error('Failed to refresh document:', err);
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
    } catch (err: any) {
      console.error('Failed to open document:', err);
      const errorMessage =
        err?.response?.data?.message ||
        err?.message ||
        t('studentDocuments.failedToOpenDocument');
      showError(
        `${t('studentDocuments.failedToOpenDocument')}: ${errorMessage}`,
        {
          title: commonT('error'),
        }
      );
    }
  };

  const handleDownloadDocument = async (document: TStudentDocument) => {
    if (!document.pdf_file_id) {
      showError(t('studentDocuments.noFileForDownload'), {
        title: commonT('error'),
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
    } catch (err: any) {
      console.error('Failed to download document:', err);
      const errorMessage =
        err?.response?.data?.message ||
        err?.message ||
        t('studentDocuments.failedToDownloadDocument');
      showError(
        `${t('studentDocuments.failedToDownloadDocument')}: ${errorMessage}`,
        {
          title: commonT('error'),
        }
      );
    }
  };

  const handleSignDocument = (document: TStudentDocument) => {
    if (!student) return;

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
              } catch (err) {
                console.error('Failed to refresh viewer:', err);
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

  return (
    <div className="w-full rounded-lg bg-gray-100 transition-all duration-200 ease-in-out dark:bg-gray-50 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <div className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 dark:bg-gray-100 dark:text-gray-800">
              <Disclosure.Button
                onClick={toggleDisclosure}
                className="flex flex-1 items-center gap-3 text-left text-sm font-medium focus:outline-none focus-visible:ring"
              >
                <h2>{t('studentDocuments.widgetTitle')}</h2>
                {documentCounts.total > 0 && (
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                    {documentCounts.total}
                  </span>
                )}
                {documentCounts.needsSignature > 0 && (
                  <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-600">
                    {documentCounts.needsSignature}{' '}
                    {t('studentDocuments.needsSignature')}
                  </span>
                )}
              </Disclosure.Button>
              <div className="flex items-center gap-3">
                {documentCounts.needsSignature > 0 && student?.id && (
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      openModal(
                        <DocumentSignQRModalContent
                          onClose={closeModal}
                          studentId={student.id}
                          studentName={`${student.first_name} ${student.last_name}`}
                          documentIds={documents
                            .filter((d) => {
                              // Check if document is archived - either by archived_at timestamp OR by ARCHIVED status
                              if (d.archived_at || d.status === 'ARCHIVED')
                                return false;
                              // Use signature counts to determine if document needs signing
                              const requiredCount =
                                d.required_signatures_count ??
                                (d.signature_required ? 1 : 0);
                              const completedCount =
                                d.completed_signatures_count ??
                                (d.status === 'SIGNED' ? requiredCount : 0);
                              return (
                                requiredCount > 0 &&
                                completedCount < requiredCount
                              );
                            })
                            .map((d) => d.id)}
                        />,
                        { size: 'xl' }
                      );
                    }}
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <QrCode className="h-4 w-4" />
                    Sign Documents
                  </Button>
                )}
                <PiCaretUpBold
                  className={`${
                    open ? 'rotate-180 transform' : ''
                  } h-5 w-5 text-gray-700`}
                />
              </div>
            </div>
            <AnimatePresence>
              {open && (
                <motion.div
                  key="student-documents"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                >
                  <Disclosure.Panel
                    className="max-h-[400px] min-h-[200px] w-full overflow-y-auto rounded-lg px-5 py-5 text-sm text-gray-500"
                    static
                  >
                    {/* Content */}
                    {isLoading && documents.length === 0 ? (
                      <div className="flex h-32 items-center justify-center">
                        <LoadingSpinner label={t('studentDocuments.loading')} />
                      </div>
                    ) : (
                      <DocumentList
                        documents={documents}
                        groupedDocuments={groupedDocuments}
                        isLoading={isLoading}
                        error={error}
                        onViewDocument={handleViewDocument}
                        onDownloadDocument={handleDownloadDocument}
                        onSignDocument={handleSignDocument}
                      />
                    )}
                  </Disclosure.Panel>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </Disclosure>
    </div>
  );
};

export default StudentDocumentsWidget;
