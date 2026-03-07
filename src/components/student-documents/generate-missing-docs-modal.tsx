'use client';

import React, { useState } from 'react';
import { Text, Title } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { PiCheckBold } from 'react-icons/pi';
import cn from '@/utils/class-names';

interface TDocumentType {
  value: string;
  label: string;
  description: string;
  template_id?: string;
  is_active?: boolean;
}

interface GenerateMissingDocsModalProps {
  onClose: () => void;
  missingDocumentTypes: TDocumentType[];
  onGenerate: (selectedTypes: string[]) => void;
  isGenerating: boolean;
}

const GenerateMissingDocsModal: React.FC<GenerateMissingDocsModalProps> = ({
  onClose,
  missingDocumentTypes,
  onGenerate,
  isGenerating,
}) => {
  const t = useTranslations('forms');
  const tCommon = useTranslations('common');

  const [selectedTypes, setSelectedTypes] = useState<Set<string>>(
    new Set(missingDocumentTypes.map((d) => d.value))
  );

  const allSelected = selectedTypes.size === missingDocumentTypes.length;

  const toggleType = (value: string) => {
    setSelectedTypes((prev) => {
      const next = new Set(prev);
      if (next.has(value)) {
        next.delete(value);
      } else {
        next.add(value);
      }
      return next;
    });
  };

  const toggleAll = () => {
    if (allSelected) {
      setSelectedTypes(new Set());
    } else {
      setSelectedTypes(new Set(missingDocumentTypes.map((d) => d.value)));
    }
  };

  const selectedCount = selectedTypes.size;

  return (
    <div>
      <div className="mb-5">
        <Title as="h3" className="text-xl font-bold">
          {t('studentDocuments.generateMissing')}
        </Title>
        <Text className="mt-1 text-sm text-gray-500">
          {t('studentDocuments.selectDocumentsToGenerate')}
        </Text>
      </div>

      {/* Select All */}
      <div className="mb-3">
        <button
          type="button"
          onClick={toggleAll}
          className="flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          {allSelected
            ? t('studentDocuments.deselectAll')
            : t('studentDocuments.selectAll')}
        </button>
      </div>

      {/* Document List */}
      <div className="mb-6 max-h-[400px] space-y-2 overflow-y-auto">
        {missingDocumentTypes.map((docType) => {
          const isSelected = selectedTypes.has(docType.value);
          return (
            <button
              key={docType.value}
              type="button"
              onClick={() => toggleType(docType.value)}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg border-2 px-4 py-3 text-left transition-all',
                isSelected
                  ? 'border-primary bg-primary/5 dark:bg-primary/10'
                  : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
              )}
            >
              <div
                className={cn(
                  'flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md border-2 transition-all',
                  isSelected
                    ? 'border-primary bg-primary text-gray-0'
                    : 'border-gray-300 dark:border-gray-600'
                )}
              >
                {isSelected && <PiCheckBold className="h-3 w-3" />}
              </div>
              <div className="flex-1">
                <Text className="text-sm font-medium text-gray-900">
                  {docType.label}
                </Text>
                {docType.description && (
                  <Text className="text-xs text-gray-500">
                    {docType.description}
                  </Text>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between border-t border-gray-200 pt-4 dark:border-gray-700">
        <Text className="text-sm text-gray-500">
          {t('studentDocuments.selectedCount', { count: selectedCount })}
        </Text>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose} disabled={isGenerating}>
            {tCommon('cancel')}
          </Button>
          <Button
            color="primary"
            onClick={() => onGenerate(Array.from(selectedTypes))}
            disabled={selectedCount === 0}
            isLoading={isGenerating}
          >
            {t('studentDocuments.generateSelected', { count: selectedCount })}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default GenerateMissingDocsModal;
