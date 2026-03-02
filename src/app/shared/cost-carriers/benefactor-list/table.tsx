'use client';

import React, { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import { getColumns } from '@/app/shared/cost-carriers/benefactor-list/columns';
import useBenefactorStore from 'store/fs-manager/benefactors';
import benefactorApi from '@/data/api/fs-manager/benefactors-api';
import toast from 'react-hot-toast';
import type { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import { IFilterState } from '@/app/(dashboard)/fs-manager/students/student-table';
import { getLocalTimeZone } from '@internationalized/date';
import toISODateFormat from '@/utils/to-iso-date-format';
import { useQuery } from '@tanstack/react-query';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import BenefactorContainerView from '@/app/(dashboard)/fs-manager/cost-carriers/[[...id]]/create-edit/components/container';
import { QUERY_KEYS } from '@/config/query-config';
import useCopyToClipboard from 'react-use/lib/useCopyToClipboard';
import ActionConfirmationBody from '../../action-confirmation-body';
import ActionConfirmationFooter from '../../action-confirmation-footer';
import { LuArchiveRestore } from 'react-icons/lu';
import { BenefactorDetailsView } from '@/app/(dashboard)/fs-manager/cost-carriers/details';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';
import BenefactorCreditLimitModal from '@/app/(dashboard)/fs-manager/cost-carriers/details/credit-limit-modal';
import PaymentCollectionModal from '@/app/shared/finsuite/payment-collection/payment-collection-modal';
import { useStackedModal } from '../../modal-views/modal-stack/use-modal-stack';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import ArchiveConfirmationModal from '@/components/ui/archive-confirmation-modal';
import BenefactorExportModal from './export-modal';
import { Button } from '@/components/ui/button';
import { PiArrowLineUpBold } from 'react-icons/pi';

const FilterElement = dynamic(
  () => import('@/app/shared/cost-carriers/benefactor-list/filter-element'),
  { ssr: false }
);
const TableFooter = dynamic(() => import('@/app/shared/table-footer'), {
  ssr: false,
});

const filterState: IFilterState = {
  status: { type: 'array', value: ['Aktiv', 'Entwurf'] },
  branch: { type: 'array', value: [] },
  balance: { type: 'range', value: ['', ''] },
  paid: { type: 'range', value: ['', ''] },
  total: { type: 'range', value: ['', ''] },
};

export default function CourseTable() {
  const [pageSize, setPageSize] = useState(10);
  const store = useBenefactorStore();
  const { closeModal, openModal } = useStackedModal();
  const [_, copyToClipboard] = useCopyToClipboard();
  const { t } = useCommonTranslation();
  const { canUpdate, canDelete } = useEntityPermissions('invoices');
  const { showError } = useFeedbackModal();

  const benefactorQuery = useQuery({
    queryKey: [QUERY_KEYS.BENEFACTORS],
    queryFn: benefactorApi.getAll,
  });

  // Handle success effect for TanStack Query v5
  React.useEffect(() => {
    if (benefactorQuery.data) {
      store.setBenefactors(benefactorQuery.data.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [benefactorQuery.data]);

  // Handle error effect for TanStack Query v5
  React.useEffect(() => {
    if (benefactorQuery.error) {
      showError(t('toast.errors.loadError'), { title: t('error') });
    }
  }, [benefactorQuery.error]);

  // Filter function
  const applyFilters = (
    data: TBenefactor[],
    filters: FilterState,
    searchTerm: string
  ) => {
    return data.filter((item) => {
      // Filter by branch
      if (
        filters?.branch?.value?.length &&
        filters.branch.value.some((value: string) => value !== '')
      ) {
        const itemBranchIds = item.branches?.map((b) => b.id) || [];
        if (!filters.branch.value.some((v: string) => itemBranchIds.includes(v)))
          return false;
      }

      // Filter by status
      if (
        filters?.status?.value?.length &&
        filters.status.value.some((value: string) => value !== '')
      ) {
        if (!filters.status.value?.includes(item.status)) return false;
      }

      // Filter by date range
      if (filters?.createdAt?.value?.length === 2 && item.created_at) {
        const [startDate, endDate] = filters.createdAt.value;
        if (startDate && endDate) {
          const studentDate = new Date(item.created_at).toLocaleDateString();
          const start = new Date(
            startDate?.toDate(getLocalTimeZone())
          ).toLocaleDateString();
          const end = new Date(
            endDate?.toDate(getLocalTimeZone())
          ).toLocaleDateString();

          if (studentDate < start || studentDate > end) {
            // Exclude dates before start or after end
            return false;
          }
        }
      }

      // Filter by balance, including negative numbers and ranges spanning negative to positive
      if (filters.balance?.value.length === 2 && item.balance) {
        const [start, end] = filters.balance.value;
        if (start && end) {
          // Ensure both start and end are defined
          if (
            Number.parseFloat(item.balance.toString()) <
              Number.parseFloat(start.toString()) ||
            Number.parseFloat(item.balance.toString()) >
              Number.parseFloat(end.toString())
          ) {
            return false; // Exclude items outside the specified range
          }
        }
      }

      // Filter by paid, including negative numbers and ranges spanning negative to positive
      if (filters.paid?.value.length === 2 && item.to_pay) {
        const [start, end] = filters.paid.value;
        if (start && end) {
          // Ensure both start and end are defined
          if (
            Number.parseFloat(item.to_pay.toString()) <
              Number.parseFloat(start.toString()) ||
            Number.parseFloat(item.to_pay.toString()) >
              Number.parseFloat(end.toString())
          ) {
            return false; // Exclude items outside the specified range
          }
        }
      }

      // Filter by total, including negative numbers and ranges spanning negative to positive
      if (filters.total?.value.length === 2 && item.total) {
        const [start, end] = filters.total.value;
        if (start && end) {
          // Ensure both start and end are defined
          if (
            Number.parseFloat(item.total.toString()) <
              Number.parseFloat(start.toString()) ||
            Number.parseFloat(item.total.toString()) >
              Number.parseFloat(end.toString())
          ) {
            return false; // Exclude items outside the specified range
          }
        }
      }

      // Filter by search term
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
    isFiltered,
    tableData,
    currentPage,
    totalItems,
    handlePaginate,
    filters,
    updateFilter,
    searchTerm,
    handleSearch,
    sortConfig,
    handleSort,
    selectedRowKeys,
    setSelectedRowKeys,
    handleRowSelect,
    handleSelectAll,
    handleDelete,
    handleReset,
  } = useTable(store.benefactors, pageSize, applyFilters, filterState);

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onDeleteItem = useCallback(async (id: string) => {
    try {
      await benefactorApi.update(
        {
          deleted_at: toISODateFormat(new Date().toISOString()),
        },
        id
      );
      store.removeBenefactor(id);
      handleDelete(id);
      closeModal();
      toast.success(t('toast.success.deleted'));
    } catch (error: any) {
      showError(
        error?.response?.data?.message ||
          error?.message ||
          t('dialogs.errors.deleteError'),
        { title: t('error') }
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onArchiveItem = useCallback(async (id: string): Promise<void> => {
    try {
      const benefactor = await benefactorApi.update(
        {
          archived_at: toISODateFormat(new Date().toISOString()),
          status: 'Archiviert',
        },
        id
      );
      store.updateBenefactor(benefactor.data);
      if (!filters?.status?.value?.includes('Archiviert')) {
        handleDelete(id);
      }
      closeModal();
      toast.success(t('toast.success.archived'));
    } catch (error: any) {
      showError(
        error?.response?.data?.message ||
          error?.message ||
          t('dialogs.errors.archiveError'),
        { title: t('error') }
      );
      throw error;
    }
  }, []);

  const onRestoreItem = useCallback(async (id: string) => {
    try {
      const response = await benefactorApi.update(
        {
          archived_at: null,
          status: 'Aktiv',
        },
        id
      );
      store.updateBenefactor(response.data);
      closeModal();
      toast.success(t('toast.success.restored'));
    } catch (error: any) {
      showError(
        error?.response?.data?.message ||
          error?.message ||
          t('dialogs.errors.restoreError'),
        { title: t('error') }
      );
    }
  }, []);

  const onUpdate = React.useCallback(
    (benefactor: TBenefactor) => {
      openModal(
        <BenefactorContainerView
          benefactor={benefactor}
          onClose={closeModal}
        />,
        {
          className: 'max-w-[1000px]',
        }
      );
    },
    [store.benefactors]
  );

  const handleConfirmArchive = (id: string) => {
    if (id) {
      openModal(
        <ArchiveConfirmationModal
          title={t('dialogs.titles.archive')}
          description={t('dialogs.confirmations.archiveWithId', { id })}
          itemName={`ID: ${id}`}
          onConfirm={async () => await onArchiveItem(id)}
          onClose={closeModal}
        />,
        {
          size: 'md',
          isDismissible: true,
        }
      );
    }
  };

  const handleConfirmRestore = (id: string) => {
    if (id) {
      openModal(
        <ActionConfirmationBody
          heading={t('dialogs.titles.restore')}
          description={t('dialogs.confirmations.restoreWithId', { id })}
          icon={<LuArchiveRestore size={'70px'} className="text-warning" />}
          className="bg-warning-50 bg-opacity-50 p-5"
        />,
        {
          size: 'lg',
          isDismissible: true,
          noPadding: true,
          isOpen: true,
          header: <></>,
          footer: (
            <ActionConfirmationFooter
              acceptTitle={t('dialogs.buttons.restore')}
              rejectTitle={t('dialogs.buttons.cancel')}
              onAccept={() => onRestoreItem(id)}
              onReject={() => closeModal()}
              color="warning"
            />
          ),
        }
      );
    }
  };

  const handleConfirmDelete = (id: string) => {
    if (id) {
      const benefactor = store.benefactors.find((b) => b.id === id);
      const itemName = benefactor?.name || `ID: ${id}`;
      openModal(
        <DeleteConfirmationModal
          title={t('dialogs.titles.deleteCostCarrier')}
          description={t('dialogs.confirmations.deleteCostCarrierDescription', {
            name: itemName,
          })}
          itemName={itemName}
          onConfirm={async () => await onDeleteItem(id)}
          onClose={closeModal}
        />,
        {
          size: 'md',
          isDismissible: true,
        }
      );
    }
  };

  const handleCopyToClipboard = (value: string) => {
    copyToClipboard(value);
    toast.success(t('toast.success.copiedToClipboard'));
  };

  const onViewBenefactor = (benefactor: TBenefactor) => {
    openModal(
      <BenefactorDetailsView onClose={closeModal} benefactor={benefactor} />,
      {
        size: '5xl',
        className: 'max-w-[1900px]',
        isDismissible: false,
      }
    );
  };

  const onEditCreditLimit = (benefactor: TBenefactor) => {
    openModal(
      <BenefactorCreditLimitModal
        benefactor={benefactor}
        onClose={closeModal}
      />,
      {
        size: 'md',
      }
    );
  };

  const onPaymentCollection = (benefactor: TBenefactor) => {
    openModal(
      <PaymentCollectionModal
        benefactor={benefactor}
        closeModal={closeModal}
      />,
      {
        noPadding: true,
        className: 'max-w-[1000px]',
      }
    );
  };

  const handleExport = () => {
    const selectedBenefactors = store.benefactors.filter((b) =>
      selectedRowKeys.includes(b.id)
    );
    openModal(
      <BenefactorExportModal
        benefactors={selectedBenefactors}
        onClose={closeModal}
      />,
      {
        size: 'xl',
      }
    );
  };

  const columns = React.useMemo(
    () =>
      getColumns({
        data: store.benefactors,
        sortConfig: sortConfig as { key: string; direction: 'asc' | 'desc' },
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onChecked: handleRowSelect,
        handleSelectAll,
        onCopy: handleCopyToClipboard,
        onViewBenefactor,
        // Permission-protected actions: only pass handlers if user has permission
        onUpdate: canUpdate ? onUpdate : undefined,
        onDeleteItem: canDelete ? handleConfirmDelete : undefined,
        onArchiveItem: canUpdate ? handleConfirmArchive : undefined,
        onRestoreItem: canUpdate ? handleConfirmRestore : undefined,
        onEditCreditLimit: canUpdate ? onEditCreditLimit : undefined,
        onPaymentCollection: canUpdate ? onPaymentCollection : undefined,
        t: t as (
          key: string,
          values?: Record<string, string | number>
        ) => string,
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
    ]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } =
    useColumn(columns);

  // Combine all column width
  const columnMinWidth = visibleColumns.reduce(
    (acc, column) => acc + (column.width || 0),
    200
  );

  return (
    <>
      <ControlledTable
        scroll={{ x: columnMinWidth }}
        variant="modern"
        data={tableData}
        isLoading={isLoading || benefactorQuery.isLoading}
        showLoadingText={true}
        // @ts-ignore
        columns={visibleColumns}
        paginatorOptions={{
          pageSize,
          setPageSize,
          total: totalItems,
          current: currentPage,
          onChange: (page: number) => handlePaginate(page),
        }}
        filterOptions={{
          searchTerm,
          onSearchClear: () => {
            handleSearch('');
          },
          onSearchChange: (event) => {
            handleSearch(event.target.value);
          },
          hasSearched: isFiltered,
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
          <TableFooter
            checkedItems={selectedRowKeys}
            handleDelete={(ids: string[]) => {
              setSelectedRowKeys([]);
              handleDelete(ids);
            }}
          >
            <Button variant="outline" size="sm" onClick={handleExport}>
              <PiArrowLineUpBold className="me-1.5 h-[17px] w-[17px]" />
              {t('benefactorExport.button')}
            </Button>
          </TableFooter>
        }
        className="overflow-hidden rounded-md border border-gray-200 text-sm shadow-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0"
      />
    </>
  );
}
