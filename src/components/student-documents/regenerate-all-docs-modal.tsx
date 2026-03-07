'use client';

import React, { useState, useMemo } from 'react';
import { Text, Title } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTranslations } from 'next-intl';
import { PiCheckBold, PiWarningBold } from 'react-icons/pi';
import cn from '@/utils/class-names';
import { TStudentDocument } from '@/types/document-templates';

interface TDocumentType {
  value: string;
  label: string;
  description: string;
  template_id?: string;
  is_active?: boolean;
}

interface RegenerateAllDocsModalProps {
  onClose: () => void;
  existingDocuments: TStudentDocument[];
  availableDocumentTypes: TDocumentType[];
  onRegenerate: (selectedTemplateIds: string[]) => void;
  isRegenerating: boolean;
}

const CONFIRMATION_WORD = 'REGENERATE';

const RegenerateAllDocsModal: React.FC<RegenerateAllDocsModalProps> = ({
  onClose,
  existingDocuments,
  availableDocumentTypes,
  onRegenerate,
  isRegenerating,
}) => {
  const t = useTranslations('forms');
  const tCommon = useTranslations('common');

  // Build selectable items from existing documents grouped by template
  const regeneratableItems = useMemo(() => {
    // Get unique active (non-archived) documents with template IDs
    const seen = new Set<string>();
    return existingDocuments
      .filter((doc) => {
        if (!doc.template_id) return false;
        if (doc.archived_at || doc.status === 'ARCHIVED') return false;
        if (seen.has(doc.template_id)) return false;
        seen.add(doc.template_id);
        return true;
      })
      .map((doc) => {
        const docType = availableDocumentTypes.find(
          (dt) => dt.value === doc.document_type
        );
        return {
          templateId: doc.template_id,
          documentType: doc.document_type,
          label: docType?.label || doc.document_name,
          description: docType?.description || '',
          status: doc.status,
        };
      });
  }, [existingDocuments, availableDocumentTypes]);

  const [selectedTemplates, setSelectedTemplates] = useState<Set<string>>(
    new Set(regeneratableItems.map((item) => item.templateId))
  );
  const [confirmationInput, setConfirmationInput] = useState('');

  const allSelected = selectedTemplates.size === regeneratableItems.length;
  const isConfirmed = confirmationInput.toUpperCase() === CONFIRMATION_WORD;
  const selectedCount = selectedTemplates.size;

  const toggleTemplate = (templateId: string) => {
    setSelectedTemplates((prev) => {
      const next = new Set(prev);
      if (next.has(templateId)) {
        next.delete(templateId);
      } else {
        next.add(templateId);
      }
      return next;
    });
  };

  const toggleAll = () => {
    if (allSelected) {
      setSelectedTemplates(new Set());
    } else {
      setSelectedTemplates(
        new Set(regeneratableItems.map((item) => item.templateId))
      );
    }
  };

  return (
    <div>
      <div className="mb-5">
        <Title as="h3" className="text-xl font-bold">
          {t('studentDocuments.regenerateAll')}
        </Title>
        <Text className="mt-1 text-sm text-gray-500">
          {t('studentDocuments.regenerateAllModalDescription')}
        </Text>
      </div>

      {/* Warning Banner */}
      <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30">
        <div className="flex items-start gap-3">
          <PiWarningBold className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <Text className="text-sm font-medium text-amber-900 dark:text-amber-100">
              {t('studentDocuments.regenerateWarningTitle')}
            </Text>
            <Text className="mt-1 text-sm text-amber-700 dark:text-amber-300">
              {t('studentDocuments.regenerateWarningDescription')}
            </Text>
          </div>
        </div>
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
      <div className="mb-5 max-h-[300px] space-y-2 overflow-y-auto">
        {regeneratableItems.map((item) => {
          const isSelected = selectedTemplates.has(item.templateId);
          return (
            <button
              key={item.templateId}
              type="button"
              onClick={() => toggleTemplate(item.templateId)}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg border-2 px-4 py-3 text-left transition-all',
                isSelected
                  ? 'border-amber-400 bg-amber-50/50 dark:border-amber-600 dark:bg-amber-950/20'
                  : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
              )}
            >
              <div
                className={cn(
                  'flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md border-2 transition-all',
                  isSelected
                    ? 'border-amber-500 bg-amber-500 text-gray-0'
                    : 'border-gray-300 dark:border-gray-600'
                )}
              >
                {isSelected && <PiCheckBold className="h-3 w-3" />}
              </div>
              <div className="flex-1">
                <Text className="text-sm font-medium text-gray-900">
                  {item.label}
                </Text>
                {item.description && (
                  <Text className="text-xs text-gray-500">
                    {item.description}
                  </Text>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Confirmation Input */}
      <div className="mb-5">
        <Text className="mb-2 text-sm text-gray-700">
          {t('studentDocuments.regenerateConfirmLabel', {
            word: CONFIRMATION_WORD,
          })}
        </Text>
        <Input
          color="primary"
          placeholder={CONFIRMATION_WORD}
          value={confirmationInput}
          onChange={(e) => setConfirmationInput(e.target.value)}
          className="font-mono"
          disabled={isRegenerating}
        />
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between border-t border-gray-200 pt-4 dark:border-gray-700">
        <Text className="text-sm text-gray-500">
          {t('studentDocuments.selectedCount', { count: selectedCount })}
        </Text>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose} disabled={isRegenerating}>
            {tCommon('cancel')}
          </Button>
          <Button
            color="danger"
            onClick={() => onRegenerate(Array.from(selectedTemplates))}
            disabled={selectedCount === 0 || !isConfirmed}
            isLoading={isRegenerating}
          >
            {t('studentDocuments.confirmRegenerate', { count: selectedCount })}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default RegenerateAllDocsModal;
