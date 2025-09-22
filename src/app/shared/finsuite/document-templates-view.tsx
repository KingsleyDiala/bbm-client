'use client';

import { useState } from 'react';
import { PiPlusBold } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import {
  DocumentTemplateFilters,
  CreateDocumentTemplateData,
  TDocumentTemplateStatus,
} from '@/types/document-templates';
import DocumentTemplateTable from './document-templates/table';
import MultiStepDocumentTemplateForm from './document-templates/multi-step-form';
import CreateDocumentTemplateHeader from './document-templates/modal-header';
import { useAuth } from '@/hooks/use-auth';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import HorizontalFormBlockWrapper from './horiozontal-block';
import toast from 'react-hot-toast';
import { useQueryClient } from 'react-query';
import { QUERY_KEYS } from '@/config/query-config';

interface DocumentTemplateViewProps {
  className?: string;
}

const DocumentTemplatesView = ({ className }: DocumentTemplateViewProps) => {
  const [filters] = useState<DocumentTemplateFilters>({});
  const { can } = useAuth();
  const { t } = useCommonTranslation();
  const { openModal, closeModal } = useStackedModal();
  const queryClient = useQueryClient();

  const canCreate = can.createDocumentTemplate();

  const handleCreateTemplate = async (
    data: CreateDocumentTemplateData,
    status?: TDocumentTemplateStatus
  ) => {
    try {
      const { documentTemplatesApi } = await import(
        '@/data/api/fs-manager/finSuite/document-templates-api'
      );
      await documentTemplatesApi.create(data);

      // Refresh template
      queryClient.invalidateQueries(QUERY_KEYS.DOCUMENT_TEMPLATES);

      // Show appropriate success message based on status
      const isDraft = status === TDocumentTemplateStatus.DRAFT;
      const successMessage = isDraft
        ? t('table.documentTemplates.savedAsDraftSuccessfully')
        : t('table.documentTemplates.createdSuccessfully');

      toast.success(successMessage);

      closeModal();
    } catch (error) {
      throw error;
    }
  };

  const openCreateModal = () => {
    const handleClose = () => {
      closeModal();
    };

    openModal(
      <MultiStepDocumentTemplateForm
        onClose={handleClose}
        onSubmit={handleCreateTemplate}
      />,
      {
        size: '5xl',
        placement: 'center',
        header: <CreateDocumentTemplateHeader onClose={handleClose} />,
        noPadding: true,
      }
    );
  };

  return (
    <div className={`@container ${className || ''}`}>
      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title={t('table.documentTemplates.title')}
        description={t('table.documentTemplates.description')}
        descriptionClassName="max-w-[500px]"
        className="border-0 pb-20"
      >
        {canCreate && (
          <div className="col-span-2 flex justify-end gap-4">
            <Button type="button" color="primary" onClick={openCreateModal}>
              <PiPlusBold className="me-1.5 h-4 w-4" />
              {t('table.documentTemplates.addTemplate')}
            </Button>
          </div>
        )}
      </HorizontalFormBlockWrapper>
      <div>
        <DocumentTemplateTable
          className="w-full @xs:col-span-full"
          filters={filters}
        />
      </div>
    </div>
  );
};

export default DocumentTemplatesView;
