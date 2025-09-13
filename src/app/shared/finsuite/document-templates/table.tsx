'use client';

import { useCallback, useMemo, useState } from 'react';
import { getColumns } from './columns';
import { useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import { Button } from '@/components/ui/button';
import TableFooter from '@/app/shared/table-footer';
import ControlledTable from '@/components/controlled-table';
import { exportToCSV } from '@/utils/export-to-csv';
import toast from 'react-hot-toast';
import { useQuery, useQueryClient } from 'react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { documentTemplatesApi } from '@/data/api/fs-manager/finSuite/document-templates-api';
import {
  DocumentTemplate,
  DocumentTemplateFilters,
} from '@/types/document-templates';
import { useConfirmationModal } from '@/hooks/use-confirmation-modal';
import { useAuth } from '@/hooks/use-auth';
import { isAxiosError } from 'axios';
import { useCommonTranslation } from '@/hooks/use-translation';

interface DocumentTemplateTableProps {
  className?: string;
  filters?: DocumentTemplateFilters;
}

const DocumentTemplateTable = ({
  className,
  filters = {},
}: DocumentTemplateTableProps) => {
  const [pageSize, setPageSize] = useState(10);
  const [templates, setTemplates] = useState<DocumentTemplate[]>([]);

  const queryClient = useQueryClient();
  const showConfirmationModal = useConfirmationModal();
  const { can } = useAuth();
  const { t } = useCommonTranslation();

  // Check permissions
  const canUpdate = can.updateDocumentTemplate();
  const canDelete = can.deleteDocumentTemplate();

  // Fetch document templates
  const templatesQuery = useQuery(
    [QUERY_KEYS.DOCUMENT_TEMPLATES, filters],
    () => documentTemplatesApi.getAll(filters),
    {
      onSuccess: (data) => {
        setTemplates(data.templates);
      },
      onError: (error) => {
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
      },
    }
  );

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onView = useCallback(
    (template: DocumentTemplate) => {
      console.log('View template:', template);
      toast.success(t('table.documentTemplates.viewFunctionality'));
    },
    [t]
  );

  const onEdit = useCallback(
    (template: DocumentTemplate) => {
      console.log('Edit template:', template);
      toast.success(t('table.documentTemplates.editFunctionality'));
    },
    [t]
  );

  const onToggleStatus = useCallback(
    async (template: DocumentTemplate) => {
      if (!canUpdate) {
        toast.error(t('table.documentTemplates.noPermissionUpdate'));
        return;
      }

      showConfirmationModal({
        title: template.is_active
          ? t('table.documentTemplates.deactivate')
          : t('table.documentTemplates.activate'),
        description: template.is_active
          ? t('table.documentTemplates.deactivateConfirm')
          : t('table.documentTemplates.activateConfirm'),
        confirmLabel: template.is_active
          ? t('table.documentTemplates.deactivate')
          : t('table.documentTemplates.activate'),
        onConfirm: async () => {
          try {
            await documentTemplatesApi.toggleActive(
              template.id,
              !template.is_active
            );
            toast.success(
              template.is_active
                ? t('table.documentTemplates.deactivated')
                : t('table.documentTemplates.activated')
            );
            queryClient.invalidateQueries(QUERY_KEYS.DOCUMENT_TEMPLATES);
          } catch (error) {
            // Provide specific error messages based on status code
            if (isAxiosError(error)) {
              if (error.response?.status === 401) {
                toast.error(t('informationBanners.sessionExpired'));
              } else if (error.response?.status === 403) {
                toast.error(t('table.documentTemplates.noPermissionUpdate'));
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
    [canUpdate, showConfirmationModal, queryClient, t]
  );

  const onDelete = useCallback(
    async (template: DocumentTemplate) => {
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
            queryClient.invalidateQueries(QUERY_KEYS.DOCUMENT_TEMPLATES);
          } catch (error) {
            // Provide specific error messages based on status code
            if (isAxiosError(error)) {
              if (error.response?.status === 401) {
                toast.error(t('informationBanners.sessionExpired'));
              } else if (error.response?.status === 403) {
                toast.error(t('table.documentTemplates.noPermissionDelete'));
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
    [canDelete, showConfirmationModal, queryClient, t]
  );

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
  } = useTable(templates, pageSize, () => []);

  const columns = useMemo(
    () =>
      getColumns({
        data: templates,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        handleSelectAll,
        onChecked: handleRowSelect,
        onView: canUpdate ? onView : undefined,
        onEdit: canUpdate ? onEdit : undefined,
        onToggleStatus: canUpdate ? onToggleStatus : undefined,
        onDelete: canDelete ? onDelete : undefined,
        t,
      }),
    [
      templates,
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
      t,
    ]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } =
    useColumn(columns);

  const onExport = useCallback(() => {
    if (!templates.length) {
      toast.error(t('table.documentTemplates.noDataToExport'));
      return;
    }

    const exportData = templates.map((template) => ({
      [t('table.documentTemplates.templateName')]: template.name,
      [t('table.documentTemplates.description')]: template.description || '',
      [t('table.documentTemplates.documentType')]: template.document_type,
      [t('table.documentTemplates.fields')]: template.fields?.length || 0,
      [t('table.documentTemplates.usage')]: template.usage_count || 0,
      [t('table.documentTemplates.requiresSignature')]:
        template.requires_signature
          ? t('table.documentTemplates.yes')
          : t('table.documentTemplates.no'),
      [t('table.documentTemplates.status')]: template.is_active
        ? t('table.documentTemplates.active')
        : t('table.documentTemplates.inactive'),
      [t('table.documentTemplates.created')]: template.created_at,
      [t('table.documentTemplates.by')]: template.created_by_name || '',
    }));

    exportToCSV(
      exportData,
      'Document Templates',
      `document-templates-${new Date().toISOString().split('T')[0]}`
    );
  }, [templates, t]);

  return (
    <div className={className}>
      <ControlledTable
        variant="modern"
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
        tableFooter={
          <TableFooter
            checkedItems={selectedRowKeys}
            handleDelete={(ids: string[]) => {
              console.log('Bulk delete:', ids);
              toast.success(
                t('table.documentTemplates.bulkDeleteFunctionality')
              );
            }}
          >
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
