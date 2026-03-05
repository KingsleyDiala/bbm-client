'use client';

import React, { useCallback, useState, useMemo } from 'react';
import { getColumns } from './columns';
import { useTable, FilterState } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import TableFooter from '@/app/shared/table-footer';
import ControlledTable from '@/components/controlled-table';
import ButtonGroupComponent from '@/components/ui/button-group';
import {
  exportData,
  type ExportFormat,
  type ExportColumn,
} from '@/utils/export-data';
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
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useStackedModal } from '../../modal-views/modal-stack/use-modal-stack';
import { AuditHistoryModal } from '@/components/audit/audit-history-modal';
import DocumentPreviewModal from '@/components/document-preview/document-preview-modal';
import FilterElement from './filter-element';
import BulkAssignBranchesModal from './bulk-assign-branches-modal';
import BulkRegenerateModal from './bulk-regenerate-modal';
import { getDocumentTypeLabel } from '@/utils/document-types';
import {
  PiCheckCircleBold,
  PiXCircleBold,
  PiArchiveBold,
  PiNotePencilBold,
  PiDownloadSimpleBold,
  PiFileTextBold,
  PiFilePdfBold,
  PiBuildingsBold,
} from 'react-icons/pi';

interface DocumentTemplateTableProps {
  className?: string;
  filters?: DocumentTemplateFilters;
  onEdit?: (template: TDocumentTemplate) => void;
  onDesign?: (template: TDocumentTemplate) => void;
}

const DocumentTemplateTable = ({
  className,
  filters: apiFilters = {},
  onEdit: onEditProp,
  onDesign: onDesignProp,
}: DocumentTemplateTableProps) => {
  const [pageSize, setPageSize] = useState(10);
  const [_, copyToClipboard] = useCopyToClipboard();
  const queryClient = useQueryClient();
  const showConfirmationModal = useConfirmationModal();
  const { can } = useAuth();
  const { t: tCommon } = useCommonTranslation();
  // Cast t to accept any string key for dynamic translation keys
  const t = tCommon as (
    key: string,
    options?: Record<string, unknown>
  ) => string;
  const { closeModal, openModal } = useStackedModal();
  const { showError } = useFeedbackModal();

  // Check permissions
  const canUpdate = can.updateDocumentTemplate();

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
          showError(t('informationBanners.sessionExpired'), {
            title: t('error'),
          });
        } else if (error.response?.status === 403) {
          showError(t('table.documentTemplates.noPermissionView'), {
            title: t('error'),
          });
        } else {
          showError(t('table.documentTemplates.loadFailed'), {
            title: t('error'),
          });
        }
      } else {
        showError(t('table.documentTemplates.loadFailed'), {
          title: t('error'),
        });
      }
    }
  }, [templatesQuery.error, t, showError]);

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
      toast.success(t('table.documentTemplates.idCopied'));
    },
    [copyToClipboard, t]
  );

  const onToggleStatus = useCallback(
    async (template: TDocumentTemplate) => {
      if (!canUpdate) {
        showError(t('table.documentTemplates.noPermissionUpdate'), {
          title: t('error'),
        });
        return;
      }

      const isActive = template.status === TDocumentTemplateStatus.ACTIVE;
      const isInactive = template.status === TDocumentTemplateStatus.INACTIVE;
      const isDraft = template.status === TDocumentTemplateStatus.DRAFT;

      // Cannot reactivate archived templates
      if (template.status === TDocumentTemplateStatus.ARCHIVED) {
        showError(t('table.documentTemplates.cannotReactivateArchived'), {
          title: t('error'),
        });
        return;
      }

      // Only allow status changes for ACTIVE, INACTIVE, and DRAFT templates
      if (!isActive && !isInactive && !isDraft) {
        showError(t('table.documentTemplates.invalidStatusForToggle'), {
          title: t('error'),
        });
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
            await queryClient.invalidateQueries({
              queryKey: [QUERY_KEYS.DOCUMENT_TEMPLATES],
            });
            closeModal();
            toast.success(config.successMessage);
          } catch (error) {
            // Provide specific error messages based on status code
            if (isAxiosError(error)) {
              if (error.response?.status === 401) {
                showError(t('informationBanners.sessionExpired'), {
                  title: t('error'),
                });
              } else if (error.response?.status === 403) {
                showError(t('table.documentTemplates.noPermissionUpdate'), {
                  title: t('error'),
                });
              } else if (error.response?.status === 400) {
                // Handle specific 400 errors for reactivate/disable/activate
                const errorMessage =
                  actionType === 'disable'
                    ? t('table.documentTemplates.disableFailed')
                    : t('table.documentTemplates.reactivateFailed');
                showError(errorMessage, { title: t('error') });
              } else {
                showError(t('table.documentTemplates.updateFailed'), {
                  title: t('error'),
                });
              }
            } else {
              showError(t('table.documentTemplates.updateFailed'), {
                title: t('error'),
              });
            }
          }
        },
      });
    },
    [canUpdate, queryClient, t, showConfirmationModal, closeModal, showError]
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

  // Open bulk regenerate modal for a single template
  const handleOpenBulkRegenerateModal = useCallback(
    (template: TDocumentTemplate) => {
      if (!canUpdate) {
        showError(t('table.documentTemplates.noPermissionUpdate'), {
          title: t('error'),
        });
        return;
      }

      openModal(
        <BulkRegenerateModal
          template={template}
          onClose={closeModal}
          onSuccess={() => {
            queryClient.invalidateQueries({
              queryKey: [QUERY_KEYS.DOCUMENT_TEMPLATES],
            });
          }}
        />,
        {
          size: 'xl',
        }
      );
    },
    [canUpdate, openModal, closeModal, t, queryClient, showError]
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
        onDesign: canUpdate ? onDesignProp : undefined,
        onToggleStatus: canUpdate ? (onToggleStatus as any) : undefined,
        onViewHistory: onViewHistory as any,
        onCopy: handleCopyToClipboard,
        onBulkRegenerate: canUpdate ? handleOpenBulkRegenerateModal : undefined,
        t,
      }),
    [
      templatesQuery.data?.data,
      selectedRowKeys,
      onHeaderCellClick,
      handleSelectAll,
      handleRowSelect,
      canUpdate,
      onView,
      onEdit,
      onToggleStatus,
      onViewHistory,
      handleCopyToClipboard,
      handleOpenBulkRegenerateModal,
      t,
    ]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } =
    useColumn(columns);

  const minWidth = visibleColumns.reduce((acc, col) => acc + col.width || 0, 0);

  // Get selected templates for bulk operations
  const selectedTemplates = useMemo(() => {
    return (
      templatesQuery.data?.data?.filter((template) =>
        selectedRowKeys.includes(template.id)
      ) || []
    );
  }, [templatesQuery.data?.data, selectedRowKeys]);

  // Export columns definition with German headers
  const exportColumns: ExportColumn[] = useMemo(
    () => [
      {
        key: 'name',
        header: t('table.documentTemplates.templateName'),
      },
      {
        key: 'description',
        header: t('table.documentTemplates.description'),
        formatter: (value) => value || '',
      },
      {
        key: 'document_type',
        header: t('table.documentTemplates.documentType'),
        formatter: (value) => getDocumentTypeLabel(value, t),
      },
      {
        key: 'requires_signature',
        header: t('table.documentTemplates.requiresSignature'),
        formatter: (value) =>
          value
            ? t('table.documentTemplates.yes')
            : t('table.documentTemplates.no'),
      },
      {
        key: 'status',
        header: t('table.documentTemplates.status'),
        formatter: (value) =>
          t(`table.documentTemplates.${value.toLowerCase()}`),
      },
      {
        key: 'priority',
        header: t('table.documentTemplates.form.metadata.priorityLabel'),
        formatter: (value) =>
          t(`table.documentTemplates.form.metadata.priorities.${value}`),
      },
      {
        key: 'branches',
        header: t('table.documentTemplates.form.metadata.branchesLabel'),
        formatter: (value) =>
          Array.isArray(value)
            ? (value as Array<{ name: string }>).map((b) => b.name).join(', ')
            : '',
      },
      {
        key: 'created_at',
        header: t('table.documentTemplates.created'),
        formatter: (value) =>
          value
            ? new Date(value).toLocaleDateString('de-DE', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
              })
            : '',
      },
      {
        key: 'updated_at',
        header: t('table.documentTemplates.updated'),
        formatter: (value) =>
          value
            ? new Date(value).toLocaleDateString('de-DE', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
              })
            : '',
      },
      {
        key: 'created_by',
        header: t('table.documentTemplates.createdBy'),
        formatter: (value) => value || '',
      },
    ],
    [t]
  );

  // Export handler for different formats
  const handleExport = useCallback(
    (format: ExportFormat) => {
      if (selectedTemplates.length === 0) {
        showError(t('table.documentTemplates.noDataToExport'), {
          title: t('error'),
        });
        return;
      }

      // Remove duplicates based on template ID
      const uniqueTemplates = Array.from(
        new Map(selectedTemplates.map((t) => [t.id, t])).values()
      );

      exportData(format, {
        filename: `dokumentvorlagen-${new Date().toISOString().split('T')[0]}`,
        title: t('table.documentTemplates.exportTitle'),
        columns: exportColumns,
        data: uniqueTemplates,
      });

      toast.success(t('table.documentTemplates.exportSuccess'));
    },
    [selectedTemplates, exportColumns, t, showError]
  );

  // Bulk status change handler
  const handleBulkStatusChange = useCallback(
    async (status: TDocumentTemplateStatus) => {
      if (!canUpdate) {
        showError(t('table.documentTemplates.noPermissionUpdate'), {
          title: t('error'),
        });
        return;
      }

      if (selectedRowKeys.length === 0) {
        showError(t('table.documentTemplates.bulk.noTemplatesSelected'), {
          title: t('error'),
        });
        return;
      }

      const statusLabels: Record<TDocumentTemplateStatus, string> = {
        [TDocumentTemplateStatus.ACTIVE]: t('table.documentTemplates.active'),
        [TDocumentTemplateStatus.INACTIVE]: t(
          'table.documentTemplates.inactive'
        ),
        [TDocumentTemplateStatus.ARCHIVED]: t(
          'table.documentTemplates.archived'
        ),
        [TDocumentTemplateStatus.DRAFT]: t('table.documentTemplates.draft'),
      };

      showConfirmationModal({
        title: t('table.documentTemplates.bulk.changeStatusTitle'),
        description: t('table.documentTemplates.bulk.changeStatusDescription', {
          count: selectedRowKeys.length,
          status: statusLabels[status],
        }),
        confirmLabel: t('table.documentTemplates.bulk.changeStatus'),
        confirmColor:
          status === TDocumentTemplateStatus.ARCHIVED ? 'warning' : 'primary',
        onConfirm: async () => {
          try {
            const result = await documentTemplatesApi.bulkUpdateStatus(
              selectedRowKeys,
              status
            );
            await queryClient.invalidateQueries({
              queryKey: [QUERY_KEYS.DOCUMENT_TEMPLATES],
            });
            closeModal();
            toast.success(
              result.message ||
                t('table.documentTemplates.bulk.statusChangeSuccess', {
                  count: result.updated,
                })
            );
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
                    t('table.documentTemplates.bulk.statusChangeFailed'),
                  { title: t('error') }
                );
              }
            } else {
              showError(t('table.documentTemplates.bulk.statusChangeFailed'), {
                title: t('error'),
              });
            }
          }
        },
      });
    },
    [
      canUpdate,
      selectedRowKeys,
      queryClient,
      t,
      showConfirmationModal,
      closeModal,
      showError,
    ]
  );

  // Open bulk assign branches modal
  const handleOpenAssignBranchesModal = useCallback(() => {
    if (!canUpdate) {
      showError(t('table.documentTemplates.noPermissionUpdate'), {
        title: t('error'),
      });
      return;
    }

    if (selectedRowKeys.length === 0) {
      showError(t('table.documentTemplates.bulk.noTemplatesSelected'), {
        title: t('error'),
      });
      return;
    }

    openModal(
      <BulkAssignBranchesModal
        selectedIds={selectedRowKeys}
        onClose={closeModal}
      />,
      {
        size: 'md',
      }
    );
  }, [canUpdate, selectedRowKeys, openModal, closeModal, t, showError]);

  // Status change dropdown buttons
  const statusDropdownButtons = useMemo(
    () => [
      {
        label: t('table.documentTemplates.active'),
        description: t('table.documentTemplates.bulk.setToActive'),
        onClick: () => handleBulkStatusChange(TDocumentTemplateStatus.ACTIVE),
        startContent: <PiCheckCircleBold className="text-lg text-success" />,
        color: 'success' as const,
      },
      {
        label: t('table.documentTemplates.inactive'),
        description: t('table.documentTemplates.bulk.setToInactive'),
        onClick: () => handleBulkStatusChange(TDocumentTemplateStatus.INACTIVE),
        startContent: <PiXCircleBold className="text-lg text-danger" />,
        color: 'danger' as const,
      },
      {
        label: t('table.documentTemplates.draft'),
        description: t('table.documentTemplates.bulk.setToDraft'),
        onClick: () => handleBulkStatusChange(TDocumentTemplateStatus.DRAFT),
        startContent: <PiNotePencilBold className="text-lg text-primary" />,
        color: 'primary' as const,
      },
      {
        label: t('table.documentTemplates.archived'),
        description: t('table.documentTemplates.bulk.setToArchived'),
        onClick: () => handleBulkStatusChange(TDocumentTemplateStatus.ARCHIVED),
        startContent: <PiArchiveBold className="text-lg text-warning" />,
        color: 'warning' as const,
      },
    ],
    [t, handleBulkStatusChange]
  );

  // Export dropdown buttons
  const exportDropdownButtons = useMemo(
    () => [
      {
        label: 'CSV',
        description: t('table.documentTemplates.bulk.exportAsCSV'),
        onClick: () => handleExport('csv'),
        startContent: <PiDownloadSimpleBold className="text-lg text-success" />,
        color: 'success' as const,
      },
      {
        label: 'Excel',
        description: t('table.documentTemplates.bulk.exportAsExcel'),
        onClick: () => handleExport('excel'),
        startContent: <PiFileTextBold className="text-lg text-success" />,
        color: 'success' as const,
      },
      {
        label: 'JSON',
        description: t('table.documentTemplates.bulk.exportAsJSON'),
        onClick: () => handleExport('json'),
        startContent: <PiFileTextBold className="text-lg text-primary" />,
        color: 'primary' as const,
      },
      {
        label: 'PDF',
        description: t('table.documentTemplates.bulk.exportAsPDF'),
        onClick: () => handleExport('pdf'),
        startContent: <PiFilePdfBold className="text-lg text-danger" />,
        color: 'danger' as const,
      },
    ],
    [t, handleExport]
  );

  return (
    <div className={className}>
      <ControlledTable
        variant="modern"
        scroll={{ x: minWidth }}
        isLoading={tableIsLoading || templatesQuery.isLoading}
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
            <div className="flex items-center gap-3">
              {/* Status Change Button Group */}
              {canUpdate && (
                <ButtonGroupComponent
                  size="sm"
                  mainButton={{
                    label: t('table.documentTemplates.bulk.changeStatus'),
                    onClick: () =>
                      handleBulkStatusChange(TDocumentTemplateStatus.ACTIVE),
                    startContent: <PiCheckCircleBold />,
                    disabled: selectedRowKeys.length === 0,
                  }}
                  dropdownButtons={statusDropdownButtons}
                  menuClassName="max-w-[300px]"
                />
              )}

              {/* Export Button Group */}
              <ButtonGroupComponent
                size="sm"
                mainButton={{
                  label: t('table.documentTemplates.export'),
                  onClick: () => handleExport('csv'),
                  startContent: <PiDownloadSimpleBold />,
                  disabled: selectedRowKeys.length === 0,
                }}
                dropdownButtons={exportDropdownButtons}
                menuClassName="max-w-[300px]"
              />

              {/* Assign Branches Button Group */}
              {canUpdate && (
                <ButtonGroupComponent
                  size="sm"
                  mainButton={{
                    label: t('table.documentTemplates.bulk.assignBranches'),
                    onClick: handleOpenAssignBranchesModal,
                    startContent: <PiBuildingsBold />,
                    disabled: selectedRowKeys.length === 0,
                  }}
                  disableDropdown
                />
              )}
            </div>
          </TableFooter>
        }
      />
    </div>
  );
};

export default DocumentTemplateTable;
