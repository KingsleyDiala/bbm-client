'use client';

import React from 'react';
import ButtonGroupComponent from '@/components/ui/button-group';
import { PiPlusBold, PiPlus } from 'react-icons/pi';
import { useTranslations } from 'next-intl';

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

  if (missingDocumentTypes.length === 0) {
    return null;
  }

  return (
    <ButtonGroupComponent
      menuClassName="max-w-[400px]"
      mainButton={{
        onClick: () => null,
        label: t('add'),
        startContent: <PiPlusBold />,
      }}
      dropdownButtons={[
        // Auto-generate all option
        {
          onClick: onAutoGenerateAll,
          label: isAutoGenerating
            ? t('studentDocuments.generating')
            : t('studentDocuments.autoGenerateAll'),
          color: 'secondary' as const,
          description: t('studentDocuments.autoGenerateAllDescription'),
          startContent: <PiPlusBold size={24} />,
        },
        // Individual document type options (skip the first one as it's handled by main button)
        ...missingDocumentTypes.slice(1).map((docType) => ({
          onClick: () => onGenerateDocument(docType),
          label: generatingDocuments.has(docType.value)
            ? t('studentDocuments.generatingDocument', {
                documentType: docType.label,
              })
            : docType.label,
          color: 'primary' as const,
          description: docType.description,
          startContent: <PiPlus size={24} />,
        })),
      ]}
    />
  );
};

export default DocumentGenerationControls;
