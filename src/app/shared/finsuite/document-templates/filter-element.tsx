'use client';

import React from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { useMedia } from '@/hooks/use-media';
import { IFilterCriteria } from '@/hooks/use-table';
import Select from '@/components/ui/select-dropdown';
import { SelectOption } from '@/components/ui/select';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useQuery } from 'react-query';
import { documentTemplatesApi } from '@/data/api/fs-manager/finSuite/document-templates-api';
import { QUERY_KEYS } from '@/config/query-config';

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
  const { data: dependencies, isLoading } = useQuery(
    QUERY_KEYS.DOCUMENT_TEMPLATE_DEPENDENCIES,
    documentTemplatesApi.getDependencies,
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
    }
  );

  // Helper function to get localized status label
  const getStatusLabel = (statusValue: string): string => {
    const statusKey = statusValue.toLowerCase();
    switch (statusKey) {
      case 'active':
        return t('table.documentTemplates.active');
      case 'inactive':
        return t('table.documentTemplates.inactive');
      case 'draft':
        return t('table.documentTemplates.draft');
      default:
        return statusValue;
    }
  };

  // Status filter options from API with localization
  const statusOptions: SelectOption[] =
    dependencies?.documentStatuses?.map((status) => {
      const localizedLabel = getStatusLabel(status.value);
      return {
        value: status.value,
        name: localizedLabel,
        label: localizedLabel,
      };
    }) || [];

  // Helper function to get localized document type label
  const getDocumentTypeLabel = (docTypeValue: string): string => {
    // For now, just return the original value to prevent translation errors
    // TODO: Implement proper localization when translation keys are properly configured
    return docTypeValue;
  };

  // Document type filter options from API with localization
  const documentTypeOptions: SelectOption[] =
    dependencies?.documentTypes?.map((docType) => {
      const localizedLabel = getDocumentTypeLabel(docType.value);
      return {
        value: docType.value,
        name: localizedLabel,
        label: localizedLabel,
      };
    }) || [];

  // Helper function to get localized priority label
  const getPriorityLabel = (priorityValue: string): string => {
    // For now, just return the original value to prevent translation errors
    // TODO: Implement proper localization when translation keys are properly configured
    return priorityValue;
  };

  // Priority filter options from API with localization
  const priorityOptions: SelectOption[] =
    dependencies?.documentPriorities?.map((priority) => {
      const localizedLabel = getPriorityLabel(priority.value);
      return {
        value: priority.value,
        name: localizedLabel,
        label: localizedLabel,
      };
    }) || [];

  // Branch filter options from API
  const branchOptions: SelectOption[] =
    dependencies?.branches?.map((branch) => ({
      value: branch.id,
      name: branch.name,
      label: branch.name,
    })) || [];

  // Class filter options from API
  const classOptions: SelectOption[] =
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

      {/* Class Filter */}
      <Select
        name="class-filter"
        isLoading={isLoading}
        options={classOptions}
        value={filters['class']?.value}
        withSection
        onChange={(value) => {
          updateFilter('class', value as string, 'string');
        }}
        className="w-full min-w-[200px] !max-w-[400px]"
        {...(isMediumScreen && {
          label: t('table.documentTemplates.form.metadata.classesLabel'),
          labelClassName: 'font-medium text-gray-700',
        })}
        withCheckBox
        placeholder={t(
          'table.documentTemplates.form.metadata.filters.classPlaceholder'
        )}
        withChips
        selectionMode="multiple"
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
