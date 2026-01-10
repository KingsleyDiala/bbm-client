'use client';

import React, { useCallback, useState } from 'react';
import { getColumns } from './columns';
import { useTable, FilterState } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import { Button } from '@/components/ui/button';
import TableFooter from '@/app/shared/table-footer';
import ControlledTable from '@/components/controlled-table';
import { exportToCSV } from '@/utils/export-to-csv';
import toast from 'react-hot-toast';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { documentTemplatesApi } from '@/data/api/fs-manager/finSuite/document-templates-api';
import {
  DocumentTemplateFilters,
  TDocumentTemplate,
  TDocumentTemplateStatus,
} from '@/types/document-templates';
import { useConfirmationModal } from '@/hooks/use-confirmation-modal';
import { useAuth } from '@/hooks/use-auth';
import { isAxiosError } from 'axios';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useStackedModal } from '../../modal-views/modal-stack/use-modal-stack';
import { AuditHistoryModal } from '@/components/audit/audit-history-modal';
import DocumentPreviewModal from '@/components/document-preview/document-preview-modal';
import FilterElement from './filter-element';

interface DocumentTemplateTableProps {
  className?: string;
  filters?: DocumentTemplateFilters;
  onEdit?: (template: TDocumentTemplate) => void;
}

const DocumentTemplateTable = ({
  className,
  filters: apiFilters = {},
  onEdit: onEditProp,
}: DocumentTemplateTableProps) => {
  const [pageSize, setPageSize] = useState(10);
  const [_, copyToClipboard] = useCopyToClipboard();
  const queryClient = useQueryClient();
  const showConfirmationModal = useConfirmationModal();
  const { can } = useAuth();
  const { t } = useCommonTranslation();
  const { closeModal, openModal } = useStackedModal();

  // Check permissions
  const canUpdate = can.updateDocumentTemplate();
  const canDelete = can.deleteDocumentTemplate();

  // Filter function for document templates
  const applyFilters = React.useCallback(
    (data: TDocumentTemplate[], filters: FilterState, searchTerm: string) => {
      let filteredData = [...data];

      // Apply search term filter
      if (searchTerm) {
        const lowerSearchTerm = searchTerm.toLowerCase();
        filteredData = filteredData.filter(
          (template) =>
            template.name.toLowerCase().includes(lowerSearchTerm) ||
            template.description?.toLowerCase().includes(lowerSearchTerm) ||
            template.document_type.toLowerCase().includes(lowerSearchTerm) ||
            template.created_by?.toLowerCase().includes(lowerSearchTerm)
        );
      }

      // Apply status filter
      if (
        filters.status?.value &&
        Array.isArray(filters.status.value) &&
        filters.status.value.length > 0
      ) {
        filteredData = filteredData.filter((template) =>
          filters.status!.value.includes(template.status)
        );
      }

      // Apply document type filter
      if (
        filters.document_type?.value &&
        Array.isArray(filters.document_type.value) &&
        filters.document_type.value.length > 0
      ) {
        filteredData = filteredData.filter((template) =>
          filters.document_type!.value.includes(template.document_type)
        );
      }

      // Apply priority filter
      if (
        filters.priority?.value &&
        Array.isArray(filters.priority.value) &&
        filters.priority.value.length > 0
      ) {
        filteredData = filteredData.filter((template) =>
          filters.priority!.value.includes(template.priority)
        );
      }

      // Apply created date range filter
      if (
        filters.created_at?.value &&
        Array.isArray(filters.created_at.value)
      ) {
        const [startDate, endDate] = filters.created_at.value;
        if (startDate || endDate) {
          filteredData = filteredData.filter((template) => {
            const templateDate = new Date(template.created_at);
            const start = startDate
              ? new Date(startDate as string | number | Date)
              : null;
            const end = endDate
              ? new Date(endDate as string | number | Date)
              : null;

            if (start && end) {
              return templateDate >= start && templateDate <= end;
            } else if (start) {
              return templateDate >= start;
            } else if (end) {
              return templateDate <= end;
            }
            return true;
          });
        }
      }

      // Apply signature requirement filter
      if (
        filters.requires_signature?.value &&
        Array.isArray(filters.requires_signature.value) &&
        filters.requires_signature.value.length > 0
      ) {
        filteredData = filteredData.filter((template) => {
          const signatureRequired = template.requires_signature
            ? 'true'
            : 'false';
          return filters.requires_signature!.value.includes(signatureRequired);
        });
      }

      // Apply branch filter
      if (
        filters.branch?.value &&
        Array.isArray(filters.branch.value) &&
        filters.branch.value.length > 0
      ) {
        filteredData = filteredData.filter((template) => {
          // Check if any of the template's branches match the filter
          if (!template.branches || !Array.isArray(template.branches)) {
            return false;
          }
          const templateBranchIds = template.branches.map(
            (branch) => branch.id
          );
          return filters.branch!.value.some((filterBranchId: string) =>
            templateBranchIds.includes(filterBranchId)
          );
        });
      }

      // Apply class filter
      if (
        filters.class?.value &&
        Array.isArray(filters.class.value) &&
        filters.class.value.length > 0
      ) {
        filteredData = filteredData.filter((template) => {
          // Check if any of the template's applicable classes match the filter
          if (
            !template.applicable_classes ||
            !Array.isArray(template.applicable_classes)
          ) {
            return false;
          }
          return filters.class!.value.some((filterClassId: string) =>
            template.applicable_classes.includes(filterClassId)
          );
        });
      }

      return filteredData;
    },
    []
  );

  // Initial filter state - exclude ARCHIVED by default (app standard)
  const filterState: FilterState = React.useMemo(
    () => ({
      status: {
        type: 'array',
        value: [
          TDocumentTemplateStatus.ACTIVE,
          TDocumentTemplateStatus.DRAFT,
          TDocumentTemplateStatus.INACTIVE,
        ],
      },
      document_type: { type: 'array', value: [] },
      priority: { type: 'array', value: [] },
      created_at: { type: 'date', value: [null, null] },
      requires_signature: { type: 'array', value: [] },
      branch: { type: 'array', value: [] },
      class: { type: 'array', value: [] },
    }),
    []
  );

  // Fetch document templates
  const templatesQuery = useQuery({
    queryKey: [QUERY_KEYS.DOCUMENT_TEMPLATES, apiFilters],
    queryFn: () => documentTemplatesApi.getAll(apiFilters),
  });

  // Handle error with useEffect (TanStack Query v5 pattern)
  React.useEffect(() => {
    if (templatesQuery.error) {
      const error = templatesQuery.error;
      console.error('Query error:', error);
      // Provide specific error messages based on status code
      if (isAxiosError(error)) {
        if (error.response?.status === 401) {
          toast.error(t('informationBanners.sessionExpired'));
        } else if (error.response?.status === 403) {
          toast.error(t('table.documentTemplates.noPermissionView'));
        } else {
          toast.error(t('table.documentTemplates.loadFailed'));
        }
      } else {
        toast.error(t('table.documentTemplates.loadFailed'));
      }
    }
  }, [templatesQuery.error, t]);

  const onView = useCallback(
    (template: TDocumentTemplate) => {
      openModal(
        <DocumentPreviewModal template={template} onClose={closeModal} />,
        {
          size: '5xl',
          className: 'max-w-[1900px]',
        }
      );
    },
    [openModal, closeModal]
  );

  const onEdit = useCallback(
    (template: TDocumentTemplate) => {
      if (onEditProp) {
        onEditProp(template);
      } else {
        console.log('Edit template:', template);
        toast.success(t('table.documentTemplates.editFunctionality'));
      }
    },
    [onEditProp, t]
  );

  const onViewHistory = useCallback(
    (template: TDocumentTemplate) => {
      openModal(
        <AuditHistoryModal
          entityType="DocumentTemplate"
          entityId={template.id}
          entityName={template.name}
          onClose={closeModal}
        />,
        {
          size: '3xl',
        }
      );
    },
    [openModal, closeModal]
  );

  const handleCopyToClipboard = useCallback(
    (value: string) => {
      copyToClipboard(value);
      toast.success('ID copied to clipboard');
    },
    [copyToClipboard]
  );

  const onToggleStatus = useCallback(
    async (template: TDocumentTemplate) => {
      if (!canUpdate) {
        toast.error(t('table.documentTemplates.noPermissionUpdate'));
        return;
      }

      const isActive = template.status === TDocumentTemplateStatus.ACTIVE;
      const isInactive = template.status === TDocumentTemplateStatus.INACTIVE;
      const isDraft = template.status === TDocumentTemplateStatus.DRAFT;

      // Cannot reactivate archived templates
      if (template.status === TDocumentTemplateStatus.ARCHIVED) {
        toast.error(t('table.documentTemplates.cannotReactivateArchived'));
        return;
      }

      // Only allow status changes for ACTIVE, INACTIVE, and DRAFT templates
      if (!isActive && !isInactive && !isDraft) {
        toast.error(t('table.documentTemplates.invalidStatusForToggle'));
        return;
      }

      const actionType = isActive ? 'disable' : 'reactivate'; // Use reactivate for both INACTIVE and DRAFT
      const modalConfig = {
        disable: {
          title: t('table.documentTemplates.disableTemplate'),
          description: t('table.documentTemplates.disableConfirm'),
          confirmLabel: t('table.documentTemplates.disable'),
          confirmColor: 'warning' as const,
          successMessage: t('table.documentTemplates.disabled'),
          apiCall: () => documentTemplatesApi.disable(template.id),
        },
        reactivate: {
          title: t('table.documentTemplates.reactivateTemplate'),
          description: t('table.documentTemplates.reactivateConfirm'),
          confirmLabel: t('table.documentTemplates.reactivate'),
          confirmColor: 'success' as const,
          successMessage: t('table.documentTemplates.reactivated'),
          apiCall: () => documentTemplatesApi.reactivate(template.id),
        },
      };

      const config = modalConfig[actionType];

      showConfirmationModal({
        title: config.title,
        description: config.description,
        confirmLabel: config.confirmLabel,
        confirmColor: config.confirmColor,
        onConfirm: async () => {
          try {
            await config.apiCall();
            await queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.DOCUMENT_TEMPLATES] });
            closeModal();
            toast.success(config.successMessage);
          } catch (error) {
            // Provide specific error messages based on status code
            if (isAxiosError(error)) {
              if (error.response?.status === 401) {
                toast.error(t('informationBanners.sessionExpired'));
              } else if (error.response?.status === 403) {
                toast.error(t('table.documentTemplates.noPermissionUpdate'));
              } else if (error.response?.status === 400) {
                // Handle specific 400 errors for reactivate/disable/activate
                const errorMessage =
                  actionType === 'disable'
                    ? t('table.documentTemplates.disableFailed')
                    : t('table.documentTemplates.reactivateFailed');
                toast.error(errorMessage);
              } else {
                toast.error(t('table.documentTemplates.updateFailed'));
              }
            } else {
              toast.error(t('table.documentTemplates.updateFailed'));
            }
          }
        },
      });
    },
    [canUpdate, queryClient, t, showConfirmationModal, closeModal]
  );

  const onDelete = useCallback(
    async (template: TDocumentTemplate) => {
      if (!canDelete) {
        toast.error(t('table.documentTemplates.noPermissionDelete'));
        return;
      }

      showConfirmationModal({
        title: t('table.documentTemplates.deleteTemplate'),
        description: t('table.documentTemplates.deleteConfirm'),
        confirmLabel: t('delete'),
        confirmColor: 'danger',
        onConfirm: async () => {
          try {
            await documentTemplatesApi.delete(template.id);
            toast.success(t('table.documentTemplates.deleted'));
            await queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.DOCUMENT_TEMPLATES] });
            closeModal();
          } catch (error) {
            // Provide specific error messages based on status code
            if (isAxiosError(error)) {
              if (error.response?.status === 401) {
                toast.error(t('informationBanners.sessionExpired'));
              } else if (error.response?.status === 403) {
                toast.error(t('table.documentTemplates.noPermissionDelete'));
              } else if (error.response?.status === 400) {
                toast.error(t('table.documentTemplates.deleteFailed'));
              } else {
                toast.error(t('table.documentTemplates.deleteFailed'));
              }
            } else {
              toast.error(t('table.documentTemplates.deleteFailed'));
            }
          }
        },
      });
    },
    [canDelete, queryClient, t, showConfirmationModal, closeModal]
  );

  // Memoize the data to prevent unnecessary re-renders
  const templateData = React.useMemo(() => {
    return templatesQuery.data?.data ?? [];
  }, [templatesQuery.data?.data]);

  const {
    isLoading: tableIsLoading,
    tableData,
    currentPage,
    totalItems,
    handlePaginate,
    searchTerm,
    handleSearch,
    handleSort,
    selectedRowKeys,
    handleRowSelect,
    handleSelectAll,
    isFiltered,
    filters,
    updateFilter,
    handleReset,
  } = useTable(templateData, pageSize, applyFilters, filterState);

  const onHeaderCellClick = useCallback(
    (value: string) => ({
      onClick: () => {
        handleSort(value);
      },
    }),
    [handleSort]
  );

  const columns = React.useMemo(
    () =>
      getColumns({
        data: templatesQuery.data?.data ?? [],
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        handleSelectAll,
        onChecked: handleRowSelect,
        onView: canUpdate ? (onView as any) : undefined,
        onEdit: canUpdate ? (onEdit as any) : undefined,
        onToggleStatus: canUpdate ? (onToggleStatus as any) : undefined,
        onDelete: canDelete ? (onDelete as any) : undefined,
        onViewHistory: onViewHistory as any,
        onCopy: handleCopyToClipboard,
        t,
      }),
    [
      templatesQuery.data?.data,
      selectedRowKeys,
      onHeaderCellClick,
      handleSelectAll,
      handleRowSelect,
      canUpdate,
      canDelete,
      onView,
      onEdit,
      onToggleStatus,
      onDelete,
      onViewHistory,
      handleCopyToClipboard,
      t,
    ]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } =
    useColumn(columns);

  const minWidth = visibleColumns.reduce((acc, col) => acc + col.width || 0, 0);

  const onExport = useCallback(() => {
    if (!templatesQuery.data?.data?.length) {
      toast.error(t('table.documentTemplates.noDataToExport'));
      return;
    }

    const exportData = templatesQuery.data?.data?.map((template) => ({
      [t('table.documentTemplates.templateName')]: template.name,
      [t('table.documentTemplates.description')]: template.description || '',
      [t('table.documentTemplates.documentType')]: template.document_type,
      [t('table.documentTemplates.fields')]: 0, // TDocumentTemplate doesn't have fields
      [t('table.documentTemplates.usage')]: 0, // TDocumentTemplate doesn't have usage_count
      [t('table.documentTemplates.requiresSignature')]:
        template.requires_signature
          ? t('table.documentTemplates.yes')
          : t('table.documentTemplates.no'),
      [t('table.documentTemplates.status')]:
        template.status === TDocumentTemplateStatus.ACTIVE
          ? t('table.documentTemplates.active')
          : t('table.documentTemplates.inactive'),
      [t('table.documentTemplates.created')]: template.created_at,
      [t('table.documentTemplates.by')]: template.created_by || '',
    }));

    exportToCSV(
      exportData,
      'Document Templates',
      `document-templates-${new Date().toISOString().split('T')[0]}`
    );
  }, [templatesQuery.data?.data, t]);

  return (
    <div className={className}>
      <ControlledTable
        variant="modern"
        scroll={{ x: minWidth }}
        isLoading={
          tableIsLoading ||
          templatesQuery.isLoading ||
          templatesQuery.isRefetching
        }
        showLoadingText={true}
        data={tableData}
        // @ts-ignore
        columns={visibleColumns}
        paginatorOptions={{
          pageSize,
          setPageSize,
          total: totalItems,
          current: currentPage,
          onChange: (page: number) => {
            handlePaginate(page);
          },
        }}
        filterOptions={{
          searchTerm,
          onSearchClear: () => {
            handleSearch('');
          },
          onSearchChange: (event) => {
            handleSearch(event.target.value);
          },
          hasSearched: !!searchTerm,
          columns,
          checkedColumns,
          setCheckedColumns,
        }}
        filterElement={
          <FilterElement
            isFiltered={isFiltered}
            filters={filters}
            updateFilter={updateFilter}
            handleReset={handleReset}
          />
        }
        tableFooter={
          <TableFooter checkedItems={selectedRowKeys}>
            <Button
              size="sm"
              onClick={onExport}
              className="dark:bg-gray-300 dark:text-gray-800"
            >
              {t('table.documentTemplates.export')}
            </Button>
          </TableFooter>
        }
      />
    </div>
  );
};

export default DocumentTemplateTable;
