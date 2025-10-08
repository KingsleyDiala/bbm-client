'use client';

import React from 'react';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { HiOutlineX } from 'react-icons/hi';
import { TStudent } from 'store/fs-manager/types';
import { useTranslations } from 'next-intl';
import DocumentGenerationControls from './document-generation-controls';

interface TDocumentType {
  value: string;
  label: string;
  description: string;
  template_id?: string;
  is_active?: boolean;
}

interface ModalHeaderProps {
  student: TStudent;
  missingDocumentTypes: TDocumentType[];
  generatingDocuments: Set<string>;
  isAutoGenerating: boolean;
  onClose: () => void;
  onGenerateDocument: (documentType: TDocumentType) => void;
  onAutoGenerateAll: () => void;
}

const ModalHeader: React.FC<ModalHeaderProps> = ({
  student,
  missingDocumentTypes,
  generatingDocuments,
  isAutoGenerating,
  onClose,
  onGenerateDocument,
  onAutoGenerateAll,
}) => {
  const t = useTranslations('forms');

  return (
    <div className="flex items-center justify-between border-b pb-3">
      <div>
        <Text className="text-2xl font-bold">
          {t('studentDocuments.title')}
        </Text>
        <Text className="text-md text-gray-600">
          {student.first_name} {student.last_name}
        </Text>
      </div>
      <div className="flex items-center gap-3">
        <DocumentGenerationControls
          missingDocumentTypes={missingDocumentTypes}
          generatingDocuments={generatingDocuments}
          isAutoGenerating={isAutoGenerating}
          onGenerateDocument={onGenerateDocument}
          onAutoGenerateAll={onAutoGenerateAll}
        />
        <Button
          variant="outline"
          onClick={onClose}
          size="sm"
          className="flex items-center gap-2"
        >
          <HiOutlineX className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default ModalHeader;
