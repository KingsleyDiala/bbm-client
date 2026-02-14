'use client';

import React, { useMemo, useEffect, useRef } from 'react';
import { PiCaretUpBold } from 'react-icons/pi';
import { Disclosure } from '@headlessui/react';
import { AnimatePresence, motion } from 'framer-motion';
import { TStudent } from 'store/fs-manager/types';
import { useDisclosureState } from '@/hooks/use-disclosure-state';
import { useTranslations } from 'next-intl';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import complianceDocumentsApi from '@/data/api/fs-manager/compliance-documents-api';
import { TComplianceDocument } from '@/types/compliance-documents';
import { ComplianceProgress } from '@/components/compliance-documents';

import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import CreateUpdateComplianceDocument from '@/app/shared/compliance-documents/modal/create-update-document';
import ComplianceDocumentsTable from './table';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import toast from 'react-hot-toast';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

interface ComplianceDocumentsProps {
  student?: TStudent;
}

const ComplianceDocuments: React.FC<ComplianceDocumentsProps> = ({
  student,
}) => {
  const t = useTranslations('compliance');
  const { openModal, closeModal } = useStackedModal();
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const disclosureName = 'compliance-documents';
  const localStorageKey = 'student-detail-view';

  const { isOpen, toggleDisclosure } = useDisclosureState(
    localStorageKey,
    disclosureName,
    false
  );

  // Fetch compliance documents
  const documentsQuery = useQuery({
    queryKey: [QUERY_KEYS.COMPLIANCE_DOCUMENTS, student?.id],
    queryFn: () => complianceDocumentsApi.getAll(student?.id ?? ''),
    enabled: !!student?.id,
  });

  // Handle error (v5 pattern) - use ref to prevent duplicate toasts
  const hasShownErrorRef = useRef(false);
  useEffect(() => {
    if (documentsQuery.error && !hasShownErrorRef.current) {
      hasShownErrorRef.current = true;
      showError(t('errors.loadFailed'), { title: t('error') });
    }
    if (!documentsQuery.error) {
      hasShownErrorRef.current = false;
    }
  }, [documentsQuery.error, t, showError]);

  const documents = useMemo(() => {
    return documentsQuery.data?.data?.data || [];
  }, [documentsQuery.data]);

  // Calculate progress
  const progress = useMemo(() => {
    const total = documents.length;
    const verified = documents.filter((d) => d.status === 'VERIFIED').length;
    return { total, verified };
  }, [documents]);

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      complianceDocumentsApi.deleteDocument(student?.id ?? '', id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.COMPLIANCE_DOCUMENTS, student?.id],
      });
      toast.success(t('modal.deleteSuccess'));
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message || t('modal.deleteError');
      showError(errorMessage, { title: t('error') });
    },
  });

  // Verify mutation
  const verifyMutation = useMutation({
    mutationFn: (id: string) =>
      complianceDocumentsApi.update(student?.id ?? '', id, {
        status: 'VERIFIED',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.COMPLIANCE_DOCUMENTS, student?.id],
      });
      toast.success(t('modal.verifySuccess'));
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message || t('modal.verifyError');
      showError(errorMessage, { title: t('error') });
    },
  });

  const handleEdit = (document: TComplianceDocument) => {
    openModal(
      <CreateUpdateComplianceDocument
        studentId={student?.id ?? ''}
        document={document}
        onClose={closeModal}
      />,
      {
        size: 'lg',
        className: 'max-w-xl',
      }
    );
  };

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  const handleVerify = (id: string) => {
    verifyMutation.mutate(id);
  };

  // Only show loading on initial fetch, not on background refetches
  // Mutations loading states are kept as they should block UI during operations
  const isLoading =
    documentsQuery.isLoading ||
    deleteMutation.isPending ||
    verifyMutation.isPending;

  return (
    <div className="w-full rounded-lg bg-gray-100 transition-all duration-200 ease-in-out dark:bg-gray-50 dark:text-gray-800">
      <Disclosure defaultOpen={isOpen}>
        {({ open }) => (
          <>
            <Disclosure.Button
              onClick={toggleDisclosure}
              className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 text-left text-sm font-medium focus:outline-none focus-visible:ring dark:bg-gray-100 dark:text-gray-800"
            >
              <div className="flex items-center gap-3">
                <h2>{t('widget.title')}</h2>
                {documents.length > 0 && (
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                    {progress.verified}/{progress.total}
                  </span>
                )}
              </div>
              <PiCaretUpBold
                className={`${
                  open ? 'rotate-180 transform' : ''
                } h-5 w-5 text-gray-700`}
              />
            </Disclosure.Button>
            <AnimatePresence>
              {open && (
                <motion.div
                  key="compliance-documents"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                >
                  <Disclosure.Panel
                    className="min-h-[400px] w-full rounded-lg px-5 py-5 text-sm text-gray-500"
                    static
                  >
                    {/* Header with progress and add button */}
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
                      {documents.length > 0 && (
                        <ComplianceProgress
                          total={progress.total}
                          verified={progress.verified}
                          className="flex-1"
                        />
                      )}
                    </div>

                    {/* Content */}
                    {isLoading && documents.length === 0 ? (
                      <div className="flex h-32 items-center justify-center">
                        <LoadingSpinner label={t('loading')} />
                      </div>
                    ) : (
                      <ComplianceDocumentsTable
                        documents={documents}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        onVerify={handleVerify}
                        isLoading={isLoading}
                        studentId={student?.id ?? ''}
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

export default ComplianceDocuments;
