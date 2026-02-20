'use client';

import React, { useCallback } from 'react';
import dynamic from 'next/dynamic';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import cn from '@/utils/class-names';
import { TStudent } from 'store/fs-manager/types';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import StudentDetailsView from '@/app/(dashboard)/fs-manager/students/details/student-details-view';
import TableNewBadge from '@/components/table-new-badge';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useMutation } from '@tanstack/react-query';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import { toast } from 'sonner';
import { useConfirmationModal } from '@/hooks/use-confirmation-modal';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

// Dynamically import ControlledTable for performance
const ControlledTable = dynamic(() => import('@/components/controlled-table'), {
  ssr: false,
});

type ColumnTypes = {
  data?: any[];
  sortConfig?: any;
  checkedItems?: string[];
  handleSelectAll?: any;
  onDeleteItem: (id: string) => void;
  onHeaderCellClick: (value: string) => { onClick: () => void };
  onChecked?: (id: string) => void;
  onViewStudent: (student: TStudent) => void;
  /** RBAC: Optional - only provided when user has UPDATE_INSTRUCTORS permission */
  onUnassignStudent?: (student: TStudent) => void;
  newBadge?: React.ReactNode;
  translate: any;
};

type BasicTableWidgetProps = {
  title?: React.ReactNode;
  className?: string;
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
  data: any[];
  instructorId?: string;
  onRefresh?: () => void;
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
};

export default function StudentsTable({
  data = [],
  getColumns,
  pageSize = 50,
  setPageSize,
  instructorId,
  onRefresh,
  enablePagination,
  variant = 'classic',
  paginatorClassName,
  noGutter,
  sticky,
  scroll = { x: 500, y: 400 },
}: BasicTableWidgetProps) {
  const { openModal, closeModal } = useStackedModal();
  const { t: translate } = useCommonTranslation();
  const confirmationModal = useConfirmationModal();
  const { showError } = useFeedbackModal();

  // RBAC: Check permission for instructor update (unassign requires update permission)
  const { canUpdate: canUpdateInstructor } =
    useEntityPermissions('instructors');

  // Create badge component at top level to avoid hooks violations in column definitions
  const newBadge = <TableNewBadge text="Neu" />;

  // Unassign student mutation
  const unassignMutation = useMutation({
    mutationFn: (studentId: string) => {
      if (!instructorId) {
        throw new Error('Instructor ID is required');
      }
      return instructorApi.unassignStudent(instructorId, studentId);
    },
    onSuccess: (response: any) => {
      const successMessage =
        response.data?.message || translate('toast.success.studentUnassigned');
      toast.success(successMessage);
      onRefresh?.();
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        translate('toast.errors.unassigningStudent');
      showError(errorMessage, { title: translate('error') });
    },
  });

  // Filter function
  const applyFilters = (
    data: TStudent[],
    _: FilterState,
    searchTerm: string
  ) => {
    const filteredData = data.filter((item) => {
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

    // Sort by first_name in ascending order
    return filteredData.sort((a, b) => {
      const firstNameA = a.first_name?.toLowerCase() || '';
      const firstNameB = b.first_name?.toLowerCase() || '';
      return firstNameA.localeCompare(firstNameB);
    });
  };

  const onViewStudent = useCallback(
    (student: TStudent) => {
      openModal(<StudentDetailsView onClose={closeModal} student={student} />, {
        size: '5xl',
        className: 'max-w-[1900px]',
      });
    },
    [openModal, closeModal]
  );

  // Handle unassign student with confirmation modal
  const onUnassignStudent = useCallback(
    (student: TStudent) => {
      confirmationModal({
        title: translate('dialogs.titles.unassignStudent'),
        description: translate(
          'forms.descriptions.unassignStudentFromInstructor'
        ),
        confirmLabel: translate('forms.buttons.unassignStudent'),
        confirmColor: 'danger',
        onConfirm: async () => {
          await unassignMutation.mutateAsync(student.id);
          closeModal(); // Close the confirmation modal after successful unassignment
        },
      });
    },
    [confirmationModal, translate, unassignMutation, closeModal]
  );

  // Define these BEFORE useTable, they'll capture handleSort/handleDelete via closure
  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onDeleteItem = (id: string) => {
    handleDelete(id);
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

  // Memoize columns following the exact pattern from basic-table-widget
  // RBAC: Only pass onUnassignStudent if user has UPDATE_INSTRUCTORS permission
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
        onViewStudent,
        // RBAC: Conditionally pass unassign handler based on permission
        onUnassignStudent: canUpdateInstructor ? onUnassignStudent : undefined,
        newBadge,
        translate,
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
      onViewStudent,
      onUnassignStudent,
      canUpdateInstructor,
      newBadge,
      translate,
    ]
  );

  const { visibleColumns } = useColumn(columns);

  const columnMinWidth = visibleColumns.reduce(
    (acc, col) => acc + (col.width || 0),
    0
  );

  return (
    <div className={cn('table-wrapper flex-grow', noGutter && 'w-[1000px]')}>
      <ControlledTable
        isLoading={isLoading}
        data={tableData}
        columns={visibleColumns}
        variant={variant}
        scroll={{ x: columnMinWidth, y: scroll?.y }}
        sticky={sticky}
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
