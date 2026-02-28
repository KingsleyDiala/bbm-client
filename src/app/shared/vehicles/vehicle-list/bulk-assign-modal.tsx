'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Title, Text } from '@/components/ui/text';
import MultiSelect, { MultiSelectOption } from '@/components/ui/multi-select';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import toast from 'react-hot-toast';
import { isAxiosError } from 'axios';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { RadioGroup, Radio } from 'rizzui';

interface BulkAssignModalProps {
  onClose: () => void;
  onSuccess?: () => void;
  // Header config
  icon: React.ReactNode;
  title: string;
  description: string;
  // Select config
  selectLabel: string;
  selectPlaceholder: string;
  options: MultiSelectOption[];
  isLoadingOptions: boolean;
  // Submit handler - returns the raw API response
  onSubmit: (
    selectedValues: string[],
    mode: 'add' | 'replace'
  ) => Promise<{
    data: { updated: number; failed: string[]; message?: string };
  }>;
  // i18n labels
  noSelectionError: string;
  assignFailed: string;
  assigningLabel: string;
  submitLabel: string;
}

export default function BulkAssignModal({
  onClose,
  onSuccess,
  icon,
  title,
  description,
  selectLabel,
  selectPlaceholder,
  options,
  isLoadingOptions,
  onSubmit,
  noSelectionError,
  assignFailed,
  assigningLabel,
  submitLabel,
}: BulkAssignModalProps) {
  const { t } = useCommonTranslation();
  const queryClient = useQueryClient();
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const [mode, setMode] = useState<string>('add');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showError } = useFeedbackModal();

  const handleSubmit = async () => {
    if (selectedValues.length === 0) {
      showError(noSelectionError, {
        title: t('error'),
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await onSubmit(selectedValues, mode as 'add' | 'replace');
      const updated = result.data.updated;
      const failed = result.data.failed;

      if (updated > 0) {
        toast.success(
          result.data.message ||
            t('vehicleBulk.assignSuccess', { count: updated })
        );
      }
      if (failed.length > 0) {
        showError(assignFailed, {
          title: t('error'),
        });
      }

      await queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.VEHICLES],
      });

      onSuccess?.();
      onClose();
    } catch (error) {
      if (isAxiosError(error)) {
        showError(
          error.response?.data?.message || assignFailed,
          { title: t('error') }
        );
      } else {
        showError(assignFailed, {
          title: t('error'),
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <div className="mb-2 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            {icon}
          </div>
          <Title as="h4" className="text-lg font-semibold">
            {title}
          </Title>
        </div>
        <Text className="text-gray-500">{description}</Text>
      </div>

      {/* Mode Selection */}
      <div className="mb-4">
        <RadioGroup
          value={mode}
          setValue={setMode}
          className="flex gap-4"
        >
          <Radio
            label={t('vehicleBulk.modeAdd')}
            value="add"
            helperText={t('vehicleBulk.modeAddDesc')}
          />
          <Radio
            label={t('vehicleBulk.modeReplace')}
            value="replace"
            helperText={t('vehicleBulk.modeReplaceDesc')}
          />
        </RadioGroup>
      </div>

      {/* Selection */}
      <div className="mb-6">
        <MultiSelect
          label={selectLabel}
          placeholder={selectPlaceholder}
          options={options}
          value={selectedValues}
          onChange={(values) => setSelectedValues(values as string[])}
          isLoading={isLoadingOptions}
          searchable
          multiple
          withCheckbox
          withChips
          clearable
          className="w-full"
        />
      </div>

      {/* Footer */}
      <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isSubmitting}
        >
          {t('cancel')}
        </Button>
        <Button
          type="button"
          color="primary"
          onClick={handleSubmit}
          isLoading={isSubmitting}
          disabled={selectedValues.length === 0 || isSubmitting}
        >
          {isSubmitting ? assigningLabel : submitLabel}
        </Button>
      </div>
    </div>
  );
}
