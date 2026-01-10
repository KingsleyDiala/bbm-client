'use client';

import React from 'react';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import cn from '@/utils/class-names';
import { TCreditTransaction } from '@/data/api/helper/fahrschule/credit-transaction-data';
import { getColumns } from './columns';
import useStudentStore from 'store/fs-manager/students';
import toast from 'react-hot-toast';
import creditTransactionApi from '@/data/api/fs-manager/credit-transaction-api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import dynamic from 'next/dynamic';
import { useCallback } from 'react';
import useCopyToClipboard from 'react-use/lib/useCopyToClipboard';
import { TStudent } from 'store/fs-manager/types';
import { useCommonTranslation } from '@/hooks/use-translation';

// Dynamically import heavy modal/view components for performance
const PaymentView = dynamic(() => import('../../../../new-entries/payment'), {
  ssr: false,
});
const AlertComponent = dynamic(() => import('@/components/alert'), {
  ssr: false,
});
const InvoiceViewContent = dynamic(
  () => import('@/components/invoice/invoice-view-modal'),
  { ssr: false }
);
const RefundModal = dynamic(() => import('../refund-modal'), { ssr: false });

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
  const studentStore = useStudentStore();
  const invalidateQuery = useQueryClient();
  const [_, copyToClipboard] = useCopyToClipboard();
  const { t, locale } = useCommonTranslation();

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onDeleteItem = React.useCallback(
    async (props: { transaction_id: string; student_id: string }) => {
      try {
        await creditTransactionApi.deleteTransaction([props.transaction_id]);

        // Remove from table
        handleDelete(props.transaction_id);

        invalidateQuery.invalidateQueries({ queryKey: [props.student_id] });

        // close prompt
        closeModal();
        toast.success(t('table.payment.deleted'));
      } catch (error) {
        toast.error(t('table.payment.deleteError'));
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    []
  );

  const deleteMutation = useMutation({ mutationFn: onDeleteItem });

  // Memoized modal openers for performance
  const onEdit = useCallback(
    (data: TCreditTransaction) => {
      const student = data.student_id
        ? studentStore.getStudent(data.student_id)
        : null;
      if (student) {
        openModal(
          <PaymentView
            student={student}
            credit_transaction={data}
            closeModal={closeModal}
          />,
          {
            className: 'max-w-[800px]',
          }
        );
      }
    },
    [openModal, closeModal, studentStore]
  );

  const onInvoicePdfView = useCallback(
    (data: TCreditTransaction) => {
      // Open the invoice view directly
      if (data.invoice) {
        const student = data.student_id
          ? (studentStore.getStudent(data.student_id) as TStudent)
          : null;

        // Build the invoice object with student data for the view
        const invoiceWithRelations = {
          ...data.invoice,
          student: student
            ? {
                id: student.id,
                first_name: student.first_name,
                last_name: student.last_name,
                email: student.email,
                address: student.address,
                postcode: student.postcode,
                city: student.city,
                salutation: student.salutation,
                gender: student.gender,
              }
            : null,
        };

        openModal(
          <InvoiceViewContent
            invoice={invoiceWithRelations as any}
            onClose={() => {}}  // InvoiceViewContent already handles closing via its own closeModal
          />,
          {
            size: '4xl',
            scrollBehavior: 'inside',
            noPadding: true,
            className: 'min-h-[85vh] max-h-[95vh]',
          }
        );
      }
    },
    [openModal, studentStore]
  );

  const onRefund = useCallback(
    (data: TCreditTransaction) => {
      openModal(
        <RefundModal
          transaction={data}
          onClose={closeModal}
          onSuccess={() => {
            // Invalidate queries to refresh the transaction list
            if (data.student_id) {
              invalidateQuery.invalidateQueries({ queryKey: [data.student_id] });
            }
          }}
        />,
        {
          size: 'lg',
        }
      );
    },
    [openModal, closeModal, invalidateQuery]
  );

  const deletePrompt = useCallback(
    (transaction_id: string, student_id: string) => {
      openModal(
        <AlertComponent
          title={t('dialogs.confirmations.deleteTitle')}
          description={t('dialogs.confirmations.deletePaymentDescription')}
          actionButton={{
            isLoading: deleteMutation.isPending,
            isDisabled: deleteMutation.isPending,
            label: t('dialogs.buttons.continue'),
            color: 'danger',
            onClick: () =>
              deleteMutation.mutateAsync({
                transaction_id: transaction_id,
                student_id: student_id,
              }),
          }}
          cancelButton={{
            label: t('cancel'),
            onClick: () => closeModal(),
          }}
        />
      );
    },
    [deleteMutation.isPending, openModal, closeModal]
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

  const onCopy = (value: string) => {
    copyToClipboard(value);
    toast.success(t('toast.success.copiedToClipboard'));
  };

  const columns = React.useMemo(
    () =>
      getColumns({
        sortConfig,
        onHeaderCellClick,
        onDeleteItem: deletePrompt,
        onChecked: handleRowSelect,
        onEdit: onEdit,
        onCopy,
        onInvoicePdfView,
        onRefund,
        translate: t,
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
      t,
      locale,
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
