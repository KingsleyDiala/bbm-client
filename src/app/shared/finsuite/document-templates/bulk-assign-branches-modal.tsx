'use client';

import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Title, Text } from '@/components/ui/text';
import MultiSelect, { MultiSelectOption } from '@/components/ui/multi-select';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { documentTemplatesApi } from '@/data/api/fs-manager/finSuite/document-templates-api';
import toast from 'react-hot-toast';
import { isAxiosError } from 'axios';
import { PiBuildingsBold } from 'react-icons/pi';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

interface BulkAssignBranchesModalProps {
  selectedIds: string[];
  onClose: () => void;
  onSuccess?: () => void;
}

export default function BulkAssignBranchesModal({
  selectedIds,
  onClose,
  onSuccess,
}: BulkAssignBranchesModalProps) {
  const { t: tCommon } = useCommonTranslation();
  // Cast t to accept any string key for dynamic translation keys
  const t = tCommon as (
    key: string,
    options?: Record<string, unknown>
  ) => string;
  const queryClient = useQueryClient();
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showError } = useFeedbackModal();

  // Fetch template dependencies to get branches list
  const { data: dependencies, isLoading: isLoadingDependencies } = useQuery({
    queryKey: [QUERY_KEYS.DOCUMENT_TEMPLATE_DEPENDENCIES],
    queryFn: documentTemplatesApi.getDependencies,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  // Transform branches into MultiSelect options
  const branchOptions: MultiSelectOption[] = useMemo(() => {
    if (!dependencies?.branches) return [];
    return dependencies.branches.map((branch) => ({
      value: branch.id,
      name: branch.name,
      label: branch.name,
      description: `${branch.city}, ${branch.postcode}`,
    }));
  }, [dependencies?.branches]);

  const handleSubmit = async () => {
    if (selectedBranches.length === 0) {
      showError(t('table.documentTemplates.bulk.noBranchesSelected'), {
        title: t('error'),
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await documentTemplatesApi.bulkAssignBranches(
        selectedIds,
        selectedBranches
      );

      await queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.DOCUMENT_TEMPLATES],
      });

      toast.success(
        result.message ||
          t('table.documentTemplates.bulk.branchesAssigned', {
            count: result.updated,
          })
      );

      onSuccess?.();
      onClose();
    } catch (error) {
      if (isAxiosError(error)) {
        if (error.response?.status === 401) {
          showError(t('informationBanners.sessionExpired'), {
            title: t('error'),
          });
        } else if (error.response?.status === 403) {
          showError(t('table.documentTemplates.noPermissionUpdate'), {
            title: t('error'),
          });
        } else {
          showError(
            error.response?.data?.message ||
              t('table.documentTemplates.bulk.assignBranchesFailed'),
            { title: t('error') }
          );
        }
      } else {
        showError(t('table.documentTemplates.bulk.assignBranchesFailed'), {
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
            <PiBuildingsBold className="h-5 w-5 text-primary" />
          </div>
          <Title as="h4" className="text-lg font-semibold">
            {t('table.documentTemplates.bulk.assignBranchesTitle')}
          </Title>
        </div>
        <Text className="text-gray-500">
          {t('table.documentTemplates.bulk.assignBranchesDescription', {
            count: selectedIds.length,
          })}
        </Text>
      </div>

      {/* Branch Selection */}
      <div className="mb-6">
        <MultiSelect
          label={t('table.documentTemplates.bulk.selectBranches')}
          placeholder={t(
            'table.documentTemplates.bulk.selectBranchesPlaceholder'
          )}
          options={branchOptions}
          value={selectedBranches}
          onChange={(values) => setSelectedBranches(values as string[])}
          isLoading={isLoadingDependencies}
          searchable
          multiple
          withCheckbox
          withChips
          clearable
          className="w-full"
        />
        <Text className="mt-2 text-xs text-gray-500">
          {t('table.documentTemplates.bulk.assignBranchesNote')}
        </Text>
      </div>

      {/* Footer */}
      <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isSubmitting}
        >
          {t('table.documentTemplates.form.cancel')}
        </Button>
        <Button
          type="button"
          color="primary"
          onClick={handleSubmit}
          isLoading={isSubmitting}
          disabled={selectedBranches.length === 0 || isSubmitting}
        >
          {isSubmitting
            ? t('table.documentTemplates.bulk.assigning')
            : t('table.documentTemplates.bulk.assignBranches')}
        </Button>
      </div>
    </div>
  );
}
