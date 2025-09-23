'use client';

import {
  CreateDocumentTemplateData,
  UpdateDocumentTemplateData,
  TDocumentTemplate,
  TDocumentTemplateStatus,
} from '@/types/document-templates';
import MultiStepDocumentTemplateForm from './multi-step-form';
import CreateDocumentTemplateHeader from './modal-header';

interface CreateEditDocumentTemplateModalProps {
  onClose: () => void;
  onSubmit: (
    data: CreateDocumentTemplateData | UpdateDocumentTemplateData,
    status?: TDocumentTemplateStatus
  ) => Promise<void>;
  template?: TDocumentTemplate; // If provided, we're in edit mode
  mode?: 'create' | 'edit';
}

export default function CreateEditDocumentTemplateModal({
  onClose,
  onSubmit,
  template,
  mode = 'create',
}: CreateEditDocumentTemplateModalProps) {
  return (
    <>
      <CreateDocumentTemplateHeader 
        onClose={onClose} 
        mode={mode}
      />
      <MultiStepDocumentTemplateForm
        onClose={onClose}
        onSubmit={onSubmit}
        initialData={template}
        mode={mode}
      />
    </>
  );
}
