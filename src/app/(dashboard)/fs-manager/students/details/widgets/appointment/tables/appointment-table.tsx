'use client';

import React from 'react';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import cn from '@/utils/class-names';
import { TStudent, TTrainingAppointment } from 'store/fs-manager/types';
import dynamic from 'next/dynamic';
import useCopyToClipboard from 'react-use/lib/useCopyToClipboard';
import toast from 'react-hot-toast';
import { CalendarEvent } from '@/types';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useCallback } from 'react';
import { createCalendarEvent } from '@/utils/calendar/createCalendarEvent';
import {
  useCommonTranslation,
  TableTranslationFn,
} from '@/hooks/use-translation';

// Dynamically import DetailsEvents for performance
const DetailsEvents = dynamic(
  () =>
    import('@/app/(dashboard)/fs-manager/calendar/components/details-event'),
  { ssr: false }
);

type ColumnTypes = {
  data?: any[];
  sortConfig?: any;
  checkedItems?: string[];
  handleSelectAll?: any;
  onDeleteItem: (id: string) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  onViewDetails: (value: TTrainingAppointment) => void;
  onCopyID: (value: string) => void;
  onGenerateExcuseLetter?: (appointment: TTrainingAppointment) => void;
  onViewAdkRatings?: (appointment: TTrainingAppointment) => void;
  onRefundPayment?: (appointment: TTrainingAppointment) => void;
  t: TableTranslationFn;
};

interface BasicTableWidgetProps {
  title?: React.ReactNode;
  className?: string;
  student?: TStudent;
  pageSize?: number;
  setPageSize?: React.Dispatch<React.SetStateAction<number>>;
  getColumns: ({
    data,
    sortConfig,
    checkedItems,
    handleSelectAll,
    onDeleteItem,
    onHeaderCellClick,
    onChecked,
    onViewDetails,
    onCopyID,
    onGenerateExcuseLetter,
    onViewAdkRatings,
    onRefundPayment,
    t,
  }: ColumnTypes) => any;
  data: TTrainingAppointment[];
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
  onGenerateExcuseLetter?: (appointment: TTrainingAppointment) => void;
  onViewAdkRatings?: (appointment: TTrainingAppointment) => void;
  onRefundPayment?: (appointment: TTrainingAppointment) => void;
}

export default function AppointmentsTable({
  data = [],
  getColumns,
  pageSize = 100,
  setPageSize,
  enablePagination,
  variant = 'modern',
  paginatorClassName,
  noGutter,
  sticky,
  scroll = { x: 520, y: 400 },
  onGenerateExcuseLetter,
  onViewAdkRatings,
  onRefundPayment,
  ...props
}: BasicTableWidgetProps) {
  const { t } = useCommonTranslation();

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });
  const { openModal, closeModal } = useStackedModal();
  const [_, copyToClipboard] = useCopyToClipboard();

  const onDeleteItem = (id: string) => {
    handleDelete(id);
  };

  // Filter function
  const applyFilters = (
    data: TTrainingAppointment[],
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

  // Memoized modal opener for event details
  const onViewDetails = useCallback(
    (appointment: TTrainingAppointment) => {
      const event: CalendarEvent = createCalendarEvent(appointment);

      openModal(<DetailsEvents event={event} closeModal={closeModal} />, {
        size: '3xl',
      });
    },
    [openModal, closeModal]
  );

  const handleCopyToClipboard = (value: string) => {
    copyToClipboard(value);
    toast.success(t('table.appointments.idCopied'));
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

  const columns = React.useMemo(
    () =>
      getColumns({
        data,
        sortConfig,
        onHeaderCellClick,
        onDeleteItem,
        checkedItems: selectedRowKeys,
        onChecked: handleRowSelect,
        handleSelectAll,
        onViewDetails,
        onCopyID: handleCopyToClipboard,
        onGenerateExcuseLetter,
        onViewAdkRatings,
        onRefundPayment,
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
      onGenerateExcuseLetter,
      onRefundPayment,
      t,
    ]
  );

  const { visibleColumns } = useColumn(columns);

  const columnMinWidth = visibleColumns.reduce(
    (acc, col) => acc + (col.width || 0),
    0
  );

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
        columns={visibleColumns}
        scroll={{ x: columnMinWidth, y: scroll?.y }}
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
