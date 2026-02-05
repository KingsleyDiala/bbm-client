'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Spinner } from '@heroui/react';
import cn from '@/utils/class-names';
import { ActionIcon } from '@/components/ui/action-icon';
import { Button } from 'rizzui';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useEmailLabels, useCreateEmailLabel } from '@/hooks/api/use-email-labels';
import { TEmailLabel } from '@/data/api/email';
import { LabelDot } from './label-dot';
import { LabelForm, LabelFormValues } from './label-form';
import {
  PiX,
  PiPlus,
  PiTag,
  PiWarningCircle,
  PiMagnifyingGlass,
  PiCheck,
} from 'react-icons/pi';

export interface AssignLabelsModalProps {
  /** Email account ID for creating new labels */
  emailAccountId: string;
  /** Currently assigned label IDs */
  currentLabelIds: string[];
  /** Callback when labels are saved */
  onSave: (labelIds: string[]) => Promise<void>;
  /** Callback when modal is closed */
  onClose: () => void;
}

/**
 * AssignLabelsModal - Modal for assigning/unassigning labels to an email
 *
 * Features:
 * - Checkbox list of all labels
 * - Shows currently assigned labels as checked
 * - Search/filter labels
 * - Create new label inline
 * - Save assigns/unassigns labels
 *
 * @example
 * openModal(
 *   <AssignLabelsModal
 *     currentLabelIds={email.labels?.map(l => l.id) || []}
 *     onSave={async (labelIds) => updateEmail({ label_ids: labelIds })}
 *     onClose={closeModal}
 *   />,
 *   { size: 'sm' }
 * );
 */
export function AssignLabelsModal({
  emailAccountId,
  currentLabelIds,
  onSave,
  onClose,
}: AssignLabelsModalProps) {
  const t = useTranslations('email');
  const { openModal, closeModal } = useStackedModal();
  const [selectedIds, setSelectedIds] = useState<string[]>(currentLabelIds);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Fetch labels
  const { data: labels, isLoading, error } = useEmailLabels();
  const createLabel = useCreateEmailLabel();

  // Update selected IDs when currentLabelIds changes
  useEffect(() => {
    setSelectedIds(currentLabelIds);
  }, [currentLabelIds]);

  // Filter labels by search query
  const filteredLabels =
    labels?.filter((label) =>
      label.name.toLowerCase().includes(searchQuery.toLowerCase())
    ) || [];

  const handleToggle = (labelId: string) => {
    setSelectedIds((prev) =>
      prev.includes(labelId)
        ? prev.filter((id) => id !== labelId)
        : [...prev, labelId]
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(selectedIds);
      onClose();
    } catch (error) {
      console.error('Error saving labels:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateLabel = useCallback(() => {
    openModal(
      <div className="p-1">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          {t('labels.createLabel')}
        </h2>
        <LabelForm
          onSubmit={(values: LabelFormValues) => {
            createLabel.mutate(
              {
                email_account_id: emailAccountId,
                ...values,
              },
              {
                onSuccess: (newLabel) => {
                  closeModal();
                  // Auto-select the new label
                  if (newLabel?.id) {
                    setSelectedIds((prev) => [...prev, newLabel.id]);
                  }
                },
              }
            );
          }}
          onCancel={closeModal}
          isSubmitting={createLabel.isPending}
          submitLabel={t('common.create')}
        />
      </div>,
      { size: 'sm' }
    );
  }, [openModal, closeModal, createLabel, t, emailAccountId]);

  // Check if there are changes
  const hasChanges =
    selectedIds.length !== currentLabelIds.length ||
    !selectedIds.every((id) => currentLabelIds.includes(id));

  return (
    <div className="flex max-h-[70vh] flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <PiTag className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {t('labels.assignLabels')}
            </h2>
            <p className="text-sm text-gray-500">
              {t('labels.assignLabelsDescription')}
            </p>
          </div>
        </div>
        <ActionIcon
          variant="text"
          size="sm"
          onClick={onClose}
          title={t('common.close')}
          className="text-gray-500 hover:text-gray-700"
        >
          <PiX className="h-5 w-5" />
        </ActionIcon>
      </div>

      {/* Search */}
      <div className="border-b border-gray-200 px-6 py-3">
        <div className="relative">
          <PiMagnifyingGlass className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder={t('labels.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-gray-0 py-2 pl-9 pr-3 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto px-6 py-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Spinner color="primary" size="md" variant="dots" />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-4 py-8">
            <PiWarningCircle className="h-10 w-10 text-red-500" />
            <p className="text-gray-500">{t('labels.loadError')}</p>
          </div>
        ) : filteredLabels.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8">
            <PiTag className="mb-3 h-12 w-12 text-gray-300" />
            <h3 className="mb-1 text-base font-medium text-gray-900">
              {searchQuery ? t('labels.noSearchResults') : t('labels.noLabels')}
            </h3>
            <p className="mb-4 text-center text-sm text-gray-500">
              {searchQuery
                ? t('labels.tryDifferentSearch')
                : t('labels.createFirstDescription')}
            </p>
            {!searchQuery && (
              <Button variant="outline" onClick={handleCreateLabel}>
                <PiPlus className="me-2 h-4 w-4" />
                {t('labels.createFirst')}
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-1">
            {filteredLabels.map((label) => (
              <LabelCheckboxItem
                key={label.id}
                label={label}
                isChecked={selectedIds.includes(label.id)}
                onToggle={() => handleToggle(label.id)}
              />
            ))}
          </div>
        )}

        {/* Create new label button */}
        {labels && labels.length > 0 && !searchQuery && (
          <button
            onClick={handleCreateLabel}
            className="mt-3 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
          >
            <PiPlus className="h-4 w-4" />
            <span>{t('labels.createNewLabel')}</span>
          </button>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-gray-200 px-6 py-4">
        <div className="text-sm text-gray-500">
          {selectedIds.length > 0
            ? t('labels.selectedCount', { count: selectedIds.length })
            : t('labels.noLabelsSelected')}
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button
            color="primary"
            onClick={handleSave}
            isLoading={isSaving}
            disabled={!hasChanges}
          >
            {t('labels.saveLabels')}
          </Button>
        </div>
      </div>
    </div>
  );
}

interface LabelCheckboxItemProps {
  label: TEmailLabel;
  isChecked: boolean;
  onToggle: () => void;
}

function LabelCheckboxItem({
  label,
  isChecked,
  onToggle,
}: LabelCheckboxItemProps) {
  return (
    <motion.button
      layout
      onClick={onToggle}
      className={cn(
        'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors',
        isChecked ? 'bg-gray-100' : 'hover:bg-gray-50'
      )}
    >
      <div
        className={cn(
          'flex h-5 w-5 items-center justify-center rounded border-2 transition-colors',
          isChecked
            ? 'border-primary bg-primary text-gray-0'
            : 'border-gray-300 bg-gray-0'
        )}
      >
        {isChecked && <PiCheck className="h-3 w-3" />}
      </div>
      <LabelDot color={label.color} size="md" />
      <span className="flex-1 text-sm font-medium text-gray-900">
        {label.name}
      </span>
      {label.email_count !== undefined && label.email_count > 0 && (
        <span className="text-xs text-gray-500">{label.email_count}</span>
      )}
    </motion.button>
  );
}

export default AssignLabelsModal;
