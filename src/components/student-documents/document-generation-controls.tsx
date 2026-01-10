'use client';

import React from 'react';
import ButtonGroupComponent from '@/components/ui/button-group';
import { PiPlusBold, PiPlus } from 'react-icons/pi';
import { useTranslations } from 'next-intl';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';

interface TDocumentType {
  value: string;
  label: string;
  description: string;
  template_id?: string;
  is_active?: boolean;
}

interface DocumentGenerationControlsProps {
  missingDocumentTypes: TDocumentType[];
  generatingDocuments: Set<string>;
  isAutoGenerating: boolean;
  onGenerateDocument: (documentType: TDocumentType) => void;
  onAutoGenerateAll: () => void;
}

const DocumentGenerationControls: React.FC<DocumentGenerationControlsProps> = ({
  missingDocumentTypes,
  generatingDocuments,
  isAutoGenerating,
  onGenerateDocument,
  onAutoGenerateAll,
}) => {
  const t = useTranslations('forms');

  // RBAC: Check if user has permission to update students (required for document generation)
  const { canUpdate } = useEntityPermissions('students');

  const hasMissingDocuments = missingDocumentTypes.length > 0;

  // RBAC: Don't show generation controls if user doesn't have update permission
  if (!canUpdate) {
    return null;
  }

  return (
    <ButtonGroupComponent
      menuClassName="max-w-[400px]"
      disableDropdown={!hasMissingDocuments || isAutoGenerating}
      mainButton={{
        onClick:
          isAutoGenerating || !hasMissingDocuments
            ? () => {}
            : onAutoGenerateAll,
        label: isAutoGenerating
          ? t('studentDocuments.generating')
          : t('studentDocuments.autoGenerateAll'),
        startContent: <PiPlusBold />,
        disabled: !hasMissingDocuments || isAutoGenerating,
      }}
      dropdownButtons={missingDocumentTypes.map((docType) => {
        const isGenerating = generatingDocuments.has(docType.value);
        return {
          onClick: isGenerating ? () => {} : () => onGenerateDocument(docType),
          label: isGenerating
            ? t('studentDocuments.generatingDocument', {
                documentType: docType.label,
              })
            : docType.label,
          color: 'primary' as const,
          description: docType.description,
          startContent: <PiPlus size={24} />,
        };
      })}
    />
  );
};

export default DocumentGenerationControls;
