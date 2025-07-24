'use client';

import React from 'react';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import cn from '@/utils/class-names';
import {
  TrainingAppointmentStatus,
  TStudent,
  TTrainingAppointment,
} from 'store/fs-manager/types';
import { format, isFuture, parseISO } from 'date-fns';
import dynamic from 'next/dynamic';
import useCopyToClipboard from 'react-use/lib/useCopyToClipboard';
import toast from 'react-hot-toast';
import { CalendarEvent } from '@/types';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useCallback } from 'react';

// Dynamically import DetailsEvents for performance
const DetailsEvents = dynamic(
  () =>
    import('@/app/(dashboard)/fs-manager/kalender/components/details-event'),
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
  ...props
}: BasicTableWidgetProps) {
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
      const instructor = `${appointment.instructor?.first_name} ${appointment.instructor?.middle_name} ${appointment.instructor?.last_name}`;
      const isDraggable: boolean =
        isFuture(parseISO(appointment.start)) &&
        isFuture(parseISO(appointment.end)) &&
        (appointment.status === TrainingAppointmentStatus.PENDING ||
          appointment.status === TrainingAppointmentStatus.PLANNED);

      const isResizable: boolean =
        isFuture(parseISO(appointment.start)) &&
        isFuture(parseISO(appointment.end)) &&
        (appointment.status === TrainingAppointmentStatus.PENDING ||
          appointment.status === TrainingAppointmentStatus.PLANNED);

      const description = `${appointment.type} mit ${
        appointment.student.first_name
      } ${appointment.student.last_name} um ${format(
        parseISO(appointment.start),
        'HH:mm'
      )} Uhr.`;

      const event: CalendarEvent = {
        ...(appointment.instructor && {
          instructor,
        }),
        ...(appointment.class && {
          class: appointment.class,
        }),
        ...(appointment.vehicle && {
          vehicles: [`${appointment.vehicle?.name}`],
        }),
        ...(appointment.created_at && {
          created_at: parseISO(appointment.created_at as string),
        }),
        ...(appointment.updated_at && {
          updated_at: parseISO(appointment.updated_at),
        }),
        student: appointment.student,
        status: appointment.status as TrainingAppointmentStatus,
        start: new Date(appointment.start),
        end: new Date(appointment.end),
        title: appointment.type,
        allDay: false,
        id: appointment.id,
        product: appointment.product,
        description,
        type: appointment.type,
        ...(appointment.student && {
          participants: [
            `${appointment.student.first_name} ${appointment.student.last_name}`,
          ],
        }),
        isDraggable,
        isResizable,
        ...(appointment.instructor_id && {
          instructorId: appointment.instructor_id,
          email_invoice: appointment.email_invoice,
          ...(appointment.vehicle_id && {
            vehicle_id: appointment.vehicle_id,
          }),
          student_id: appointment.student_id,
        }),
      };

      openModal(<DetailsEvents event={event} closeModal={closeModal} />, {
        size: '3xl',
      });
    },
    [openModal, closeModal]
  );

  const handleCopyToClipboard = (value: string) => {
    copyToClipboard(value);
    toast.success('ID kopiert');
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
