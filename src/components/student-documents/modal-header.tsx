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
  documentsNeedingSignature: number;
  onClose: () => void;
  onGenerateDocument: (documentType: TDocumentType) => void;
  onAutoGenerateAll: () => void;
}

const ModalHeader: React.FC<ModalHeaderProps> = ({
  student,
  missingDocumentTypes,
  generatingDocuments,
  isAutoGenerating,
  documentsNeedingSignature,
  onClose,
  onGenerateDocument,
  onAutoGenerateAll,
}) => {
  const t = useTranslations('forms');
  const tCommon = useTranslations('common');

  return (
    <div className="flex items-center justify-between border-b pb-3">
      <div className="flex-1">
        <Text className="text-2xl font-bold">
          {t('studentDocuments.title')}
        </Text>
        <div className="flex items-center gap-2">
          <Text className="text-md text-gray-600">
            {student.first_name} {student.last_name}
          </Text>
          {documentsNeedingSignature > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-medium text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">
              <svg
                className="h-3 w-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                />
              </svg>
              {documentsNeedingSignature}{' '}
              {tCommon('signature.needsSignature', {
                count: documentsNeedingSignature,
              })}
            </span>
          )}
        </div>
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
