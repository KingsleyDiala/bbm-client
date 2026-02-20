'use client';

import React, { useMemo, useState } from 'react';
import { getColumns } from './columns';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import TableFooter from '@/app/shared/table-footer';
import ControlledTable from '@/components/controlled-table';
import { useMutation } from '@tanstack/react-query';
import { TLessonTemplate } from '@/data/api/helper/fahrschule/lesson-template';
import toast from 'react-hot-toast';
import { Text } from 'rizzui';
import useLessonTemplateStore from 'store/fs-manager/master-data/lesson-template-store';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import lessonTemplateApi from '@/data/api/fs-manager/stammdaten/lesson-template-api';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';
import { useOpenTemplateModal } from '@/app/(dashboard)/fs-manager/master-data/lesson-templates/create-edit/open-template-modal';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

const LessonTemplateTable = ({
  className,
  data = [],
  loading,
}: {
  className?: string;
  data: TLessonTemplate[];
  loading?: boolean;
}) => {
  const store = useLessonTemplateStore();
  const { openModal, closeModal } = useStackedModal();
  const openTemplateModal = useOpenTemplateModal();
  const { t } = useCommonTranslation();
  const [pageSize, setPageSize] = useState(10);
  const { canUpdate, canDelete } = useEntityPermissions('lessons');
  const { showError } = useFeedbackModal();

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const mutate = useMutation({ mutationFn: lessonTemplateApi.deleteTemplate });

  const onDeleteItem = async (id: string) => {
    openModal(
      <DeleteConfirmationModal
        title={t('lessonTemplates.deleteTemplate')}
        description={t('lessonTemplates.deleteConfirmation')}
        itemName={id}
        onConfirm={async () => {
          try {
            await mutate.mutateAsync(id);
            store.removeTemplate(id);
            handleDelete(id);
            closeModal();
            toast.success(
              <Text as="b" className="font-semibold">
                {t('lessonTemplates.success.deleted')}
              </Text>
            );
          } catch (error: any) {
            showError(
              error?.response?.data?.message ||
                error?.message ||
                t('lessonTemplates.errors.deleteFailed'),
              { title: t('error') }
            );
          }
        }}
        onClose={closeModal}
      />,
      {
        size: 'md',
        isDismissible: true,
        isOpen: true,
      }
    );
  };

  const onEditItem = React.useCallback(
    (template: TLessonTemplate) => {
      openTemplateModal({ template });
    },
    [openTemplateModal]
  );

  const applyFilters = (
    data: TLessonTemplate[],
    _: FilterState,
    searchTerm: string
  ) => {
    return data.filter((item) => {
      if (searchTerm) {
        const searchTermLower = searchTerm.toLowerCase();
        const itemMatchesSearch = Object.values(item).some(
          (value) =>
            value && String(value).toLowerCase().includes(searchTermLower)
        );
        if (!itemMatchesSearch) return false;
      }
      return true;
    });
  };

  const {
    isLoading,
    tableData,
    currentPage,
    totalItems,
    handlePaginate,
    sortConfig,
    handleSort,
    selectedRowKeys,
    handleRowSelect,
    handleSelectAll,
    handleDelete,
  } = useTable(data, pageSize, applyFilters);

  const columns = useMemo(
    () =>
      getColumns({
        data,
        sortConfig,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onChecked: handleRowSelect,
        handleSelectAll,
        // Permission-protected actions: only pass handlers if user has permission
        onDeleteItem: canDelete ? onDeleteItem : undefined,
        onEditItem: canUpdate ? onEditItem : undefined,
        t,
      }),
    [
      selectedRowKeys,
      onHeaderCellClick,
      sortConfig.key,
      sortConfig.direction,
      onDeleteItem,
      handleRowSelect,
      handleSelectAll,
      t,
      canUpdate,
      canDelete,
    ]
  );

  const { visibleColumns } = useColumn(columns);

  const columnMinWidth = visibleColumns.reduce(
    (acc, col) => acc + (col.width || 0),
    0
  );

  if (store.isTemplateLoading) {
    return (
      <div className="flex h-[400px] w-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className={className}>
      <ControlledTable
        isLoading={isLoading || loading}
        data={tableData}
        scroll={{ x: columnMinWidth, y: 600 }}
        // @ts-ignore
        columns={visibleColumns}
        variant="modern"
        rowKey={(record) => record.id}
        className="w-full text-sm"
        paginatorOptions={{
          pageSize,
          setPageSize,
          total: totalItems,
          current: currentPage,
          onChange: (page: number) => handlePaginate(page),
        }}
        tableFooter={<TableFooter checkedItems={selectedRowKeys} />}
      />
    </div>
  );
};

export default LessonTemplateTable;
