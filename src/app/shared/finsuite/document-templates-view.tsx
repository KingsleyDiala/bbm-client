'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { PiPlusBold } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import {
  DocumentTemplateFilters,
  CreateDocumentTemplateData,
  UpdateDocumentTemplateData,
  TDocumentTemplate,
  TDocumentTemplateStatus,
} from '@/types/document-templates';
import DocumentTemplateTable from './document-templates/table';
import CreateEditDocumentTemplateModal from './document-templates/create-edit-modal';
import { useAuth } from '@/hooks/use-auth';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import HorizontalFormBlockWrapper from './horiozontal-block';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { routes } from '@/config/routes';

interface DocumentTemplateViewProps {
  className?: string;
}

const DocumentTemplatesView = ({ className }: DocumentTemplateViewProps) => {
  const [filters] = useState<DocumentTemplateFilters>({});
  const { can } = useAuth();
  const { t } = useCommonTranslation();
  const { openModal, closeModal } = useStackedModal();
  const queryClient = useQueryClient();
  const router = useRouter();

  const canCreate = can.createDocumentTemplate();

  const handleCreateTemplate = async (
    data: CreateDocumentTemplateData | UpdateDocumentTemplateData,
    status?: TDocumentTemplateStatus
  ) => {
    try {
      const { documentTemplatesApi } = await import(
        '@/data/api/fs-manager/finSuite/document-templates-api'
      );
      await documentTemplatesApi.create(data as CreateDocumentTemplateData);

      // Refresh template
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.DOCUMENT_TEMPLATES],
      });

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

  const handleUpdateTemplate = async (
    templateId: string,
    data: CreateDocumentTemplateData | UpdateDocumentTemplateData,
    _status?: TDocumentTemplateStatus
  ) => {
    try {
      const { documentTemplatesApi } = await import(
        '@/data/api/fs-manager/finSuite/document-templates-api'
      );
      await documentTemplatesApi.update(
        templateId,
        data as UpdateDocumentTemplateData
      );

      // Refresh template
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.DOCUMENT_TEMPLATES],
      });

      // Show success message
      toast.success(t('table.documentTemplates.updatedSuccessfully'));

      closeModal();
    } catch (error) {
      throw error;
    }
  };

  const openCreateModal = () => {
    openModal(
      <CreateEditDocumentTemplateModal
        onClose={closeModal}
        onSubmit={handleCreateTemplate}
        mode="create"
      />,
      {
        size: '5xl',
        className: 'max-w-[1400px]',
      }
    );
  };

  const handleDesign = useCallback(
    (template: TDocumentTemplate) => {
      router.push(routes.fsManager.finSuite.documents.designer(template.id));
    },
    [router]
  );

  const openEditModal = (template: TDocumentTemplate) => {
    const handleSubmit = async (
      data: CreateDocumentTemplateData | UpdateDocumentTemplateData,
      status?: TDocumentTemplateStatus
    ) => {
      await handleUpdateTemplate(template.id, data, status);
    };

    openModal(
      <CreateEditDocumentTemplateModal
        onClose={closeModal}
        onSubmit={handleSubmit}
        template={template}
        mode="edit"
      />,
      {
        size: '5xl',
        className: 'max-w-[1400px]',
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
        className="border-0 pb-10"
      >
        {/* TODO: Re-enable when custom template creation is supported
        {canCreate && (
          <div className="col-span-2 flex justify-end gap-4">
            <Button type="button" color="primary" onClick={openCreateModal}>
              <PiPlusBold className="me-1.5 h-4 w-4" />
              {t('table.documentTemplates.addTemplate')}
            </Button>
          </div>
        )}
        */}
      </HorizontalFormBlockWrapper>
      <div>
        <DocumentTemplateTable
          className="w-full @xs:col-span-full"
          filters={filters}
          onEdit={openEditModal}
          onDesign={handleDesign}
        />
      </div>
    </div>
  );
};

export default DocumentTemplatesView;
