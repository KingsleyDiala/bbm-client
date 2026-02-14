'use client';

import React from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { useMedia } from '@/hooks/use-media';
import { IFilterCriteria } from '@/hooks/use-table';
import Select from '@/components/ui/select-dropdown';
import { SelectOption } from '@/components/ui/select';
import MultiSelect, { MultiSelectOption } from '@/components/ui/multi-select';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useQuery } from '@tanstack/react-query';
import { documentTemplatesApi } from '@/data/api/fs-manager/finSuite/document-templates-api';
import { QUERY_KEYS } from '@/config/query-config';
import {
  TDocumentTemplateStatus,
  TDocumentPriority,
} from '@/types/document-templates';
import { getDocumentStatusBadge } from './columns';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';

type FilterElementProps = {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (
    columnId: string,
    filterValue: string | any[] | boolean,
    filterType: IFilterCriteria['type']
  ) => void;
  handleReset: () => void;
};

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
}: FilterElementProps) {
  const isMediumScreen = useMedia('(max-width: 1860px)', false);
  const { t } = useCommonTranslation();

  // Fetch template dependencies from API
  // Note: getDependencies already returns the dependencies object directly (not wrapped in data)
  const { data: dependencies, isLoading } = useQuery({
    queryKey: [QUERY_KEYS.DOCUMENT_TEMPLATE_DEPENDENCIES],
    queryFn: documentTemplatesApi.getDependencies,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  // Status filter options with proper badge display (standardized to app standards)
  const statusOptions: SelectOption[] = React.useMemo(() => {
    const statuses = [
      TDocumentTemplateStatus.ACTIVE,
      TDocumentTemplateStatus.DRAFT,
      TDocumentTemplateStatus.INACTIVE,
      TDocumentTemplateStatus.ARCHIVED,
    ];

    return statuses.map((status) => {
      const translatedName = t(
        `table.documentTemplates.${status.toLowerCase()}` as any
      );
      return {
        value: status,
        name: translatedName,
        label: getDocumentStatusBadge(status, t),
      };
    });
  }, [t]);

  // Document type filter options from API with proper localization
  const documentTypeOptions: SelectOption[] = React.useMemo(() => {
    if (!dependencies?.documentTypes) return [];

    return dependencies.documentTypes.map((docType) => {
      // Map document type to translation key
      const typeKey = docType.value.toLowerCase();
      const translatedLabel = t(`table.documentTypes.${typeKey}` as any);

      return {
        value: docType.value,
        name: translatedLabel,
        label: translatedLabel,
      };
    });
  }, [dependencies?.documentTypes, t]);

  // Helper function to get priority badge
  const getPriorityBadge = (priority: TDocumentPriority) => {
    const label = t(
      `table.documentTemplates.form.metadata.priorities.${priority}`
    );

    let color: 'success' | 'warning' | 'danger' | 'info' = 'info';
    switch (priority) {
      case TDocumentPriority.URGENT:
        color = 'danger';
        break;
      case TDocumentPriority.HIGH:
        color = 'warning';
        break;
      case TDocumentPriority.MEDIUM:
        color = 'info';
        break;
      case TDocumentPriority.LOW:
        color = 'success';
        break;
    }

    return (
      <div className="flex items-center">
        <Badge color={color} renderAsDot />
        <Text className="ms-2 font-medium">{label}</Text>
      </div>
    );
  };

  // Priority filter options with proper localization and badges
  const priorityOptions: SelectOption[] = React.useMemo(() => {
    const priorities = [
      TDocumentPriority.LOW,
      TDocumentPriority.MEDIUM,
      TDocumentPriority.HIGH,
      TDocumentPriority.URGENT,
    ];

    return priorities.map((priority) => {
      const translatedName = t(
        `table.documentTemplates.form.metadata.priorities.${priority}`
      );
      return {
        value: priority,
        name: translatedName,
        label: getPriorityBadge(priority),
      };
    });
  }, [t]);

  // Branch filter options from API
  const branchOptions: SelectOption[] =
    dependencies?.branches?.map((branch) => ({
      value: branch.id,
      name: branch.name,
      label: branch.name,
    })) || [];

  // Class filter options from API (using MultiSelectOption for search support)
  const classOptions: MultiSelectOption[] =
    dependencies?.classes?.map((classItem) => ({
      value: classItem.id,
      name: classItem.name,
      label: classItem.name,
      category: classItem.category,
    })) || [];

  // Signature requirement filter options
  const signatureOptions: SelectOption[] = [
    {
      value: 'true',
      name: t('table.documentTemplates.yes'),
      label: t('table.documentTemplates.yes'),
    },
    {
      value: 'false',
      name: t('table.documentTemplates.no'),
      label: t('table.documentTemplates.no'),
    },
  ];

  return (
    <>
      {/* Status Filter */}
      <Select
        name="status-filter"
        isLoading={isLoading}
        options={statusOptions}
        value={filters['status']?.value}
        onChange={(value) => {
          updateFilter('status', value as string, 'string');
        }}
        className="w-full min-w-[200px] !max-w-[400px]"
        {...(isMediumScreen && {
          label: t('table.documentTemplates.status'),
          labelClassName: 'font-medium text-gray-700',
        })}
        withCheckBox
        placeholder={t(
          'table.documentTemplates.form.metadata.filters.statusPlaceholder'
        )}
        withChips
        selectionMode="multiple"
      />

      {/* Document Type Filter */}
      <Select
        name="document-type-filter"
        isLoading={isLoading}
        options={documentTypeOptions}
        value={filters['document_type']?.value}
        onChange={(value) => {
          updateFilter('document_type', value as string, 'string');
        }}
        className="w-full min-w-[200px] !max-w-[400px]"
        {...(isMediumScreen && {
          label: t('table.documentTemplates.documentType'),
          labelClassName: 'font-medium text-gray-700',
        })}
        withCheckBox
        placeholder={t(
          'table.documentTemplates.form.metadata.filters.documentTypePlaceholder'
        )}
        withChips
        selectionMode="multiple"
      />

      {/* Priority Filter */}
      <Select
        name="priority-filter"
        isLoading={isLoading}
        options={priorityOptions}
        value={filters['priority']?.value}
        onChange={(value) => {
          updateFilter('priority', value as string, 'string');
        }}
        className="w-full min-w-[200px] !max-w-[400px]"
        {...(isMediumScreen && {
          label: t('table.documentTemplates.form.metadata.priorityLabel'),
          labelClassName: 'font-medium text-gray-700',
        })}
        withCheckBox
        placeholder={t(
          'table.documentTemplates.form.metadata.filters.priorityPlaceholder'
        )}
        withChips
        selectionMode="multiple"
      />

      {/* Signature Requirement Filter */}
      <Select
        name="signature-filter"
        options={signatureOptions}
        value={filters['requires_signature']?.value}
        onChange={(value) => {
          updateFilter('requires_signature', value as string, 'string');
        }}
        className="w-full min-w-[200px] !max-w-[400px]"
        {...(isMediumScreen && {
          label: t('table.documentTemplates.requiresSignature'),
          labelClassName: 'font-medium text-gray-700',
        })}
        withCheckBox
        placeholder={t(
          'table.documentTemplates.form.metadata.filters.signaturePlaceholder'
        )}
        withChips
        selectionMode="multiple"
      />

      {/* Branch Filter */}
      <Select
        name="branch-filter"
        isLoading={isLoading}
        options={branchOptions}
        value={filters['branch']?.value}
        onChange={(value) => {
          updateFilter('branch', value as string, 'string');
        }}
        className="w-full min-w-[200px] !max-w-[400px]"
        {...(isMediumScreen && {
          label: t('table.documentTemplates.form.metadata.branchesLabel'),
          labelClassName: 'font-medium text-gray-700',
        })}
        withCheckBox
        placeholder={t(
          'table.documentTemplates.form.metadata.filters.branchPlaceholder'
        )}
        withChips
        selectionMode="multiple"
      />

      {/* Class Filter - Using MultiSelect for search functionality */}
      <MultiSelect
        options={classOptions}
        isLoading={isLoading}
        value={
          Array.isArray(filters['class']?.value)
            ? filters['class']?.value
            : filters['class']?.value
            ? [filters['class']?.value]
            : []
        }
        onChange={(value) => {
          updateFilter('class', value as string[], 'array');
        }}
        className="w-full min-w-[200px] !max-w-[400px]"
        label={
          isMediumScreen
            ? t('table.documentTemplates.form.metadata.classesLabel')
            : undefined
        }
        labelClassName={
          isMediumScreen ? 'font-medium text-gray-700' : undefined
        }
        placeholder={t(
          'table.documentTemplates.form.metadata.filters.classPlaceholder'
        )}
        searchable
        multiple
        withSection
        withCheckbox
        withChips
        clearable
      />

      {/* Reset Filter Button */}
      {isFiltered ? (
        <Button
          size="sm"
          onClick={handleReset}
          className="h-8 bg-gray-200/70"
          variant="flat"
        >
          <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" />{' '}
          {t('table.documentTemplates.form.metadata.filters.reset')}
        </Button>
      ) : null}
    </>
  );
}
