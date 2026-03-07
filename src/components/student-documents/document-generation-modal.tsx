'use client';

import React from 'react';
import { Text, Title } from '@/components/ui/text';
import { useTranslations } from 'next-intl';
import { PiFilePlusBold, PiArrowsClockwiseBold, PiXBold } from 'react-icons/pi';
import cn from '@/utils/class-names';

interface TDocumentType {
  value: string;
  label: string;
  description: string;
  template_id?: string;
  is_active?: boolean;
}

interface DocumentGenerationModalProps {
  onClose: () => void;
  missingDocumentTypes: TDocumentType[];
  existingDocumentCount: number;
  onSelectGenerateMissing: () => void;
  onSelectRegenerateAll: () => void;
}

const DocumentGenerationModal: React.FC<DocumentGenerationModalProps> = ({
  onClose,
  missingDocumentTypes,
  existingDocumentCount,
  onSelectGenerateMissing,
  onSelectRegenerateAll,
}) => {
  const t = useTranslations('forms');

  const hasMissingDocuments = missingDocumentTypes.length > 0;
  const hasExistingDocuments = existingDocumentCount > 0;

  return (
    <div>
      <div className="mb-6 flex items-start justify-between">
        <div>
          <Title as="h3" className="text-xl font-bold">
            {t('studentDocuments.generateDocuments')}
          </Title>
          <Text className="mt-1 text-sm text-gray-500">
            {t('studentDocuments.generateDocumentsDescription')}
          </Text>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800"
        >
          <PiXBold className="h-5 w-5" />
        </button>
      </div>

      <div className="space-y-3">
        {/* Generate Missing Documents */}
        <button
          type="button"
          disabled={!hasMissingDocuments}
          onClick={() => {
            onClose();
            onSelectGenerateMissing();
          }}
          className={cn(
            'group w-full rounded-xl border-2 p-5 text-left transition-all',
            hasMissingDocuments
              ? 'cursor-pointer border-gray-200 hover:border-primary hover:shadow-md dark:border-gray-700 dark:hover:border-primary'
              : 'cursor-not-allowed border-gray-100 opacity-50 dark:border-gray-800'
          )}
        >
          <div className="flex items-start gap-4">
            <div
              className={cn(
                'flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl',
                hasMissingDocuments
                  ? 'bg-primary/10 text-primary group-hover:bg-primary/20'
                  : 'bg-gray-100 text-gray-400 dark:bg-gray-800'
              )}
            >
              <PiFilePlusBold className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Text className="text-base font-semibold text-gray-900">
                  {t('studentDocuments.generateMissing')}
                </Text>
                {hasMissingDocuments && (
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                    {missingDocumentTypes.length}
                  </span>
                )}
              </div>
              <Text className="mt-1 text-sm text-gray-500">
                {hasMissingDocuments
                  ? t('studentDocuments.generateMissingDescription', {
                      count: missingDocumentTypes.length,
                    })
                  : t('studentDocuments.noMissingDocuments')}
              </Text>
            </div>
          </div>
        </button>

        {/* Regenerate All Documents */}
        <button
          type="button"
          disabled={!hasExistingDocuments}
          onClick={() => {
            onClose();
            onSelectRegenerateAll();
          }}
          className={cn(
            'group w-full rounded-xl border-2 p-5 text-left transition-all',
            hasExistingDocuments
              ? 'cursor-pointer border-gray-200 hover:border-amber-500 hover:shadow-md dark:border-gray-700 dark:hover:border-amber-500'
              : 'cursor-not-allowed border-gray-100 opacity-50 dark:border-gray-800'
          )}
        >
          <div className="flex items-start gap-4">
            <div
              className={cn(
                'flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl',
                hasExistingDocuments
                  ? 'bg-amber-50 text-amber-600 group-hover:bg-amber-100 dark:bg-amber-950/30 dark:text-amber-400'
                  : 'bg-gray-100 text-gray-400 dark:bg-gray-800'
              )}
            >
              <PiArrowsClockwiseBold className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <Text className="text-base font-semibold text-gray-900">
                {t('studentDocuments.regenerateAll')}
              </Text>
              <Text className="mt-1 text-sm text-gray-500">
                {hasExistingDocuments
                  ? t('studentDocuments.regenerateAllDescription')
                  : t('studentDocuments.noExistingDocuments')}
              </Text>
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};

export default DocumentGenerationModal;
