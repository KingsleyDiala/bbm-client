'use client';

import React from 'react';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import cn from '@/utils/class-names';
import { TCreditTransaction } from '@/data/api/helper/fahrschule/credit-transaction-data';
import { getColumns } from './columns';
import toast from 'react-hot-toast';
import creditTransactionApi from '@/data/api/fs-manager/credit-transaction-api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import AlertComponent from '@/components/alert';
import useCopyToClipboard from 'react-use/lib/useCopyToClipboard';
import { QUERY_KEYS } from '@/config/query-config';
import PaymentView from '@/app/(dashboard)/fs-manager/kostentraeger/new-entries/payment';
import useBenefactorStore from 'store/fs-manager/benefactors';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import InvoicePdfModal from '@/components/invoice/transaction-payment';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useCommonTranslation } from '@/hooks/use-translation';

type BasicTableWidgetProps = {
  title?: React.ReactNode;
  className?: string;
  pageSize?: number;
  setPageSize?: React.Dispatch<React.SetStateAction<number>>;
  data: TCreditTransaction[];
  enablePagination?: boolean;
  variant?: 'modern' | 'minimal' | 'classic' | 'elegant' | 'retro';
  enableSearch?: boolean;
  paginatorClassName?: string;
  searchPlaceholder?: string;
  noGutter?: boolean;
  scroll?: {
    x?: number;
    y?: number;
  };
  sticky?: boolean;
  isLoading?: boolean;
};

export default function PaymentTable({
  data = [],
  pageSize = 100,
  setPageSize,
  enablePagination,
  variant = 'modern',
  paginatorClassName,
  noGutter,
  sticky,
  scroll = { x: 520, y: 400 },
  ...props
}: BasicTableWidgetProps) {
  const { openModal, closeModal } = useStackedModal();
  const benefactorStore = useBenefactorStore();
  const invalidateQuery = useQueryClient();
  const [_, copyToClipboard] = useCopyToClipboard();
  const { t } = useCommonTranslation();

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onDeleteItem = React.useCallback(
    async (props: { transaction_id: string; benefactor_id: string }) => {
      try {
        await creditTransactionApi.deleteTransaction([props.transaction_id]);

        // Remove from table
        handleDelete(props.transaction_id);

        invalidateQuery.invalidateQueries({ queryKey: [QUERY_KEYS.BENEFACTORS] });

        // close prompt
        closeModal();
        toast.success('Gelöscht');
      } catch (error) {
        toast.error(t('dialogs.errors.deleteError'));
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    []
  );

  const deleteMutation = useMutation({ mutationFn: onDeleteItem });

  const deletePrompt = React.useCallback(
    (transaction_id: string, benefactor_id: string) => {
      openModal(
        <AlertComponent
          title="Bist du dir absolut sicher?"
          description={
            'Dieser Zahlungseintrag wird endgültig gelöscht und kann nicht rückgängig gemacht werden.. Möchtest du den Vorgang fortsetzen?'
          }
          actionButton={{
            isLoading: deleteMutation.isPending,
            isDisabled: deleteMutation.isPending,
            label: 'Fortsetzen',
            color: 'danger',
            onClick: async () =>
              await deleteMutation.mutateAsync({
                transaction_id: transaction_id,
                benefactor_id: benefactor_id,
              }),
          }}
          cancelButton={{
            label: t('dialogs.buttons.cancel'),
            onClick: () => closeModal(),
          }}
        />
      );
    },
    [deleteMutation.isPending]
  );

  // Filter function
  const applyFilters = (
    data: TCreditTransaction[],
    _: FilterState,
    searchTerm: string
  ) => {
    return data.filter((item) => {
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

  const onInvoicePdfView = (data: TCreditTransaction) => {
    const benefactor = data.benefactor_id
      ? (benefactorStore.getBenefactor(data.benefactor_id) as TBenefactor)
      : undefined;

    openModal(
      <InvoicePdfModal
        benefactor={benefactor}
        id={data.invoice_id as string}
      />,
      {
        size: '5xl',
      }
    );
  };

  const {
    isLoading,
    sortConfig,
    totalItems,
    tableData,
    currentPage,
    handleSort,
    handleDelete,
    handlePaginate,
    selectedRowKeys,
    handleRowSelect,
    handleSelectAll,
  } = useTable(data, pageSize, applyFilters);

  const onEdit = (data: TCreditTransaction) => {
    const benefactor =
      data.benefactor_id && benefactorStore.getBenefactor(data.benefactor_id);
    if (benefactor) {
      openModal(
        <PaymentView
          benefactor={benefactor}
          credit_transaction={data}
          closeModal={async () => {
            await invalidateQuery.invalidateQueries({ queryKey: [QUERY_KEYS.BENEFACTORS] });
            closeModal();
          }}
        />,
        {
          size: '4xl',
        }
      );
    }
  };

  const onCopy = (value: string) => {
    copyToClipboard(value);
    toast.success('ID kopiert');
  };

  const columns = React.useMemo(
    () =>
      getColumns({
        data: tableData,
        sortConfig,
        onHeaderCellClick,
        onDeleteItem: deletePrompt,
        onChecked: handleRowSelect,
        onEdit: onEdit,
        onCopy,
        onInvoicePdfView,
        t,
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
    ]
  );

  const { visibleColumns } = useColumn(columns);

  return (
    <div
      className={cn(
        'table-wrapper max-w-full flex-grow',
        noGutter && 'w-[1000px]'
      )}
    >
      <ControlledTable
        isLoading={isLoading || props.isLoading}
        data={tableData}
        // @ts-ignore
        columns={visibleColumns}
        scroll={scroll}
        sticky={sticky}
        variant={variant}
        {...(enablePagination && {
          paginatorOptions: {
            pageSize,
            ...(setPageSize && { setPageSize }),
            total: totalItems,
            current: currentPage,
            onChange: (page: number) => handlePaginate(page),
          },
          paginatorClassName: cn(
            'mt-4 lg:mt-5',
            noGutter && 'px-5 lg:px-7',
            paginatorClassName
          ),
        })}
      />
    </div>
  );
}
