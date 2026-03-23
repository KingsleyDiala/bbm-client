'use client';

import { useCallback, useMemo, useState } from 'react';
import { getColumns } from './columns';
import { useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import TableFooter from '@/app/shared/table-footer';
import ControlledTable from '@/components/controlled-table';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { AdkCurriculumTopic } from '@/data/api/fs-manager/adk-api';
import adkApi from '@/data/api/fs-manager/adk-api';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';
import { useStackedModal } from '../../modal-views/modal-stack/use-modal-stack';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import CreateUpdateAdkTopicForm from '../modal/adk-curriculum/create-update-topic';

const ADK_QUERY_KEY = 'adk-curriculum';

const AdkCurriculumTable = ({
  className,
  data = [],
  isDataLoading,
}: {
  className?: string;
  data: AdkCurriculumTopic[];
  isDataLoading: boolean;
}) => {
  const [pageSize, setPageSize] = useState(20);
  const { canUpdate, canDelete } = useEntityPermissions('branches'); // reuse system permission
  const t = useTranslations('common');
  const locale = useLocale();
  const { showError } = useFeedbackModal();
  const { openModal, closeModal } = useStackedModal();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adkApi.deleteCustomTopic(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ADK_QUERY_KEY] });
      toast.success(t('adk.curriculum.deleteSuccess'));
    },
    onError: (error: any) => {
      showError(
        error?.response?.data?.message ||
          error?.message ||
          t('adk.curriculum.deleteError'),
        { title: t('error') }
      );
    },
  });

  const onDeleteItem = useCallback(
    (id: string | string[]) => {
      const ids = typeof id === 'string' ? [id] : id;
      openModal(
        <DeleteConfirmationModal
          title={t('adk.curriculum.deleteTitle')}
          description={t('adk.curriculum.deleteDescription')}
          itemName={`${ids.length} ${t('adk.curriculum.topics')}`}
          onConfirm={async () => {
            try {
              for (const topicId of ids) {
                await deleteMutation.mutateAsync(topicId);
              }
              closeModal();
            } catch {
              showError(t('adk.curriculum.deleteError'), { title: t('error') });
            }
          }}
          onClose={closeModal}
        />,
        { size: 'md', isOpen: true }
      );
    },
    [openModal, closeModal, deleteMutation, showError, t]
  );

  const onEditItem = useCallback(
    (topic: AdkCurriculumTopic) => {
      openModal(
        <CreateUpdateAdkTopicForm topic={topic} onClose={closeModal} />,
        { className: 'max-w-[600px]', noPadding: false }
      );
    },
    [openModal, closeModal]
  );

  // Only custom topics can be checked/deleted (official ones are protected)
  const customTopics = useMemo(
    () => data.filter((t) => !t.is_official),
    [data]
  );

  const applyFilters = (items: AdkCurriculumTopic[], _: any, searchTerm: string) => {
    return items.filter((item) => {
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        return (
          item.name_de.toLowerCase().includes(term) ||
          (item.name_en?.toLowerCase().includes(term) ?? false) ||
          item.stage.toLowerCase().includes(term)
        );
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
    setSelectedRowKeys,
    handleRowSelect,
    handleSelectAll,
  } = useTable(data, pageSize, applyFilters);

  const onHeaderCellClick = useCallback(
    (value: string) => ({
      onClick: () => handleSort(value),
    }),
    [handleSort]
  );

  const columns = useMemo(
    () =>
      getColumns({
        data,
        sortConfig,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onChecked: handleRowSelect,
        handleSelectAll,
        onDeleteItem: canDelete ? onDeleteItem : undefined,
        onEditItem: canUpdate ? onEditItem : undefined,
        t: (key: string) => t(key as any),
        locale,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      selectedRowKeys,
      onHeaderCellClick,
      sortConfig.key,
      sortConfig.direction,
      onDeleteItem,
      handleRowSelect,
      handleSelectAll,
      canUpdate,
      canDelete,
      t,
      locale,
    ]
  );

  const { visibleColumns } = useColumn(columns);

  const columnMinWidth = visibleColumns.reduce(
    (acc, col) => acc + ((col as any).width || 0),
    0
  );

  // Only allow bulk delete for custom topics that are checked
  const customChecked = selectedRowKeys.filter((id) =>
    customTopics.some((t) => t.id === id)
  );

  return (
    <div className={className}>
      <ControlledTable
        scroll={{ x: columnMinWidth }}
        isLoading={isLoading || isDataLoading}
        data={tableData}
        // @ts-ignore
        columns={visibleColumns}
        variant="modern"
        rowKey={(record: any) => record.id}
        className="w-full text-sm"
        paginatorOptions={{
          pageSize,
          setPageSize,
          total: totalItems,
          current: currentPage,
          onChange: (page: number) => handlePaginate(page),
        }}
        tableFooter={
          <TableFooter
            checkedItems={customChecked}
            handleDelete={(ids: string[]) => {
              setSelectedRowKeys([]);
              onDeleteItem(ids);
            }}
          />
        }
      />
    </div>
  );
};

export default AdkCurriculumTable;
