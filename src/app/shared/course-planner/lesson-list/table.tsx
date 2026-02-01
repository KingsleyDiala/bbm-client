'use client';

import React, { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import { getColumns } from '@/app/shared/course-planner/lesson-list/columns';
import courseApi from '@/data/api/fs-manager/kursplanner-api';
import toast from 'react-hot-toast';
import { isAxiosError } from 'axios';
import { IFilterState } from '@/app/(dashboard)/fs-manager/students/student-table';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import { getLocalTimeZone } from '@internationalized/date';
import AlertComponent from '@/components/alert';
import { useMutation } from '@tanstack/react-query';
import useTrainingCourseStore from 'store/fs-manager/course-planner';
import { LessonStatus, TLesson } from '@/data/api/helper/fahrschule/lesson';
import lessonApi from '@/data/api/fs-manager/lesson-api';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useStackedModal } from '../../modal-views/modal-stack/use-modal-stack';
import { useLocale } from 'next-intl';
import { useAlert } from '@/hooks/use-alert';
import { LessonHistoryModal } from '@/components/audit/lesson-history-modal';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';

const FilterElement = dynamic(
  () => import('@/app/shared/course-planner/lesson-list/filter-element'),
  { ssr: false }
);
// const TableFooter = dynamic(() => import('@/app/shared/table-footer'), {
//   ssr: false,
// });

const filterState: IFilterState = {
  date: { type: 'date', value: [null, null] },
  endDate: { type: 'date', value: [null, null] },
  status: {
    type: 'array',
    value: [
      LessonStatus.CANCELLED,
      LessonStatus.COMPLETED,
      LessonStatus.SCHEDULED,
      LessonStatus.RESCHEDULED,
    ],
  },
  students: { type: 'array', value: [] },
};
interface LessonTableProps {
  lessons: TLesson[];
  course?: TTrainingCourse;
  hideFilterElement?: boolean;
  hideFilterOptions?: boolean;
  isLoading?: boolean;
}
export default function LessonTable(props: LessonTableProps) {
  const { t } = useCommonTranslation();
  const locale = useLocale() as 'de' | 'en';
  const [pageSize, setPageSize] = useState(10);
  const { openModal, closeModal } = useStackedModal();
  const store = useTrainingCourseStore();
  const showAlert = useAlert();
  const { canUpdate, canDelete } = useEntityPermissions('lessons');
  const { showError } = useFeedbackModal();

  // Helper function to check if any attendance has a signature
  const hasSignedAttendances = (lessonId: string): boolean => {
    const lesson = props.lessons.find((l) => l.id === lessonId);
    return (
      lesson?.attendances?.some((attendance) => attendance.signature) ?? false
    );
  };

  // Filter function
  const applyFilters = (
    data: TLesson[],
    filters: FilterState,
    searchTerm: string
  ) => {
    return data.filter((item) => {
      // Filter by status
      if (
        filters?.status?.value?.length &&
        filters.status.value.some((value: string) => value !== '')
      ) {
        if (!filters.status.value?.includes(item.status)) return false;
      }

      // Filter by date range
      if (filters?.date?.value?.length === 2) {
        const [startDate, endDate] = filters.date.value;
        if (startDate && endDate) {
          const itemDate = new Date(item.start);
          if (
            itemDate < new Date(startDate?.toDate(getLocalTimeZone())) || // Item date is before the start date
            itemDate > new Date(endDate?.toDate(getLocalTimeZone())) // Item date is after the end date
          ) {
            return false;
          }
        }
      }

      // Filter by Students
      if (
        filters?.students?.value?.length &&
        filters.students.value.some((value: string) => value !== '')
      ) {
        if (!item.students.some((x) => filters.students?.value.includes(x.id)))
          return false;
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
    // setSelectedRowKeys,
    handleRowSelect,
    handleSelectAll,
    handleDelete,
    handleReset,
  } = useTable(props.lessons, pageSize, applyFilters, filterState);

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onDeleteItem = useCallback(
    async (props: { course_id: string; lesson_id: string }) => {
      try {
        await lessonApi.deleteLesson(props.lesson_id);

        const course = await courseApi.getOne(props.course_id);

        // Remove from table
        handleDelete(props.lesson_id);

        store.updateCourse(course.data.data);
        // close prompt
        closeModal();
        toast.success(t('toast.success.deleted'));
      } catch (error) {
        showError(t('toast.errors.deleteFailed'), {
          title: t('error'),
        });
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [showError, t]
  );

  const deleteMutation = useMutation({ mutationFn: onDeleteItem });

  const deletePrompt = useCallback(
    (props: { course_id: string; lesson_id: string }) => {
      // Check if any attendance has a signature - prevent deletion if so
      if (hasSignedAttendances(props.lesson_id)) {
        showAlert({
          title: t('dialogs.titles.cannotDelete' as any),
          description: t('dialogs.errors.cannotDeleteSignedAttendances' as any),
        });
        return;
      }

      openModal(
        <AlertComponent
          title={t('dialogs.titles.deleteLesson')}
          description={t('dialogs.confirmations.deleteLessonDescription')}
          actionButton={{
            isLoading: deleteMutation.isPending,
            isDisabled: deleteMutation.isPending,
            label: t('dialogs.buttons.continue'),
            color: 'danger',
            onClick: async () =>
              await deleteMutation.mutateAsync({
                course_id: props.course_id,
                lesson_id: props.lesson_id,
              }),
          }}
          cancelButton={{
            label: t('dialogs.buttons.cancel'),
            onClick: () => closeModal(),
          }}
        />,
        {}
      );
    },
    [deleteMutation.isPending]
  );

  const onArchiveItem = async (props: {
    course_id: string;
    lesson_id: string;
  }) => {
    try {
      await lessonApi.update(props.lesson_id, {
        archived_at: new Date().toISOString(),
        status: LessonStatus.ARCHIVED,
      });

      const course = await courseApi.getOne(props.course_id);

      // Update record in the store
      store.updateCourse(course.data.data);

      // Close dialog modal
      closeModal();

      toast.success(t('toast.success.archived'));
    } catch (error) {
      showError(t('toast.errors.archiveFailed'), {
        title: t('error'),
      });
    }
  };

  const archiveMutation = useMutation({ mutationFn: onArchiveItem });

  const archivePrompt = useCallback(
    (props: { course_id: string; lesson_id: string }) => {
      openModal(
        <AlertComponent
          title={t('dialogs.titles.archiveLesson')}
          description={t('dialogs.confirmations.archiveLessonDescription')}
          actionButton={{
            isLoading: archiveMutation.isPending,
            isDisabled: archiveMutation.isPending,
            label: t('dialogs.buttons.continue'),
            onClick: async () =>
              await archiveMutation.mutateAsync({
                course_id: props.course_id,
                lesson_id: props.lesson_id,
              }),
          }}
          cancelButton={{
            label: t('dialogs.buttons.cancel'),
            onClick: () => closeModal(),
          }}
        />,
        {}
      );
    },
    [archiveMutation.isPending]
  );

  const onRestoreItem = useCallback(
    async (props: { course_id: string; lesson_id: string }) => {
      try {
        await lessonApi.update(props.lesson_id, {
          archived_at: null,
          status: LessonStatus.SCHEDULED,
        });

        const course = await courseApi.getOne(props.course_id);

        // Update record in the store
        store.updateCourse(course.data.data);

        // Close dialog modal
        closeModal();
        toast.success(t('toast.success.restored'));
      } catch (error) {
        showError(t('toast.errors.restoreFailed'), {
          title: t('error'),
        });
      }
    },
    [showError, t]
  );

  const restoreMutation = useMutation({ mutationFn: onRestoreItem });

  const restorePrompt = useCallback(
    (props: { course_id: string; lesson_id: string }) => {
      openModal(
        <AlertComponent
          title={t('dialogs.titles.restoreLesson')}
          description={t('dialogs.confirmations.restoreLessonDescription')}
          actionButton={{
            isLoading: restoreMutation.isPending,
            isDisabled: restoreMutation.isPending,
            label: t('dialogs.buttons.continue'),
            onClick: async () =>
              await restoreMutation.mutateAsync({
                course_id: props.course_id,
                lesson_id: props.lesson_id,
              }),
          }}
          cancelButton={{
            label: t('dialogs.buttons.cancel'),
            onClick: () => closeModal(),
          }}
        />,
        {}
      );
    },
    []
  );

  const onCancelItem = useCallback(
    async (props: { course_id: string; lesson_id: string }) => {
      try {
        const response = await courseApi.update(props.course_id, {
          lesson: {
            status: LessonStatus.CANCELLED,
            id: props.lesson_id,
          },
        });

        // Update record in the store
        store.updateCourse(response.data.data);

        // Close dialog modal
        closeModal();
        toast.success(t('toast.success.updated'));
      } catch (error) {
        showError(t('toast.errors.updateFailed'), {
          title: t('error'),
        });
      }
    },
    [showError, t]
  );

  const cancelMutation = useMutation({ mutationFn: onCancelItem });

  const cancelPrompt = useCallback(
    (props: { course_id: string; lesson_id: string }) => {
      // Check if any attendance has a signature - prevent cancellation if so
      if (hasSignedAttendances(props.lesson_id)) {
        showAlert({
          title: t('dialogs.titles.cannotCancel' as any),
          description: t('dialogs.errors.cannotCancelSignedAttendances' as any),
        });
        return;
      }

      openModal(
        <AlertComponent
          title={t('dialogs.titles.cancelLesson')}
          description={t('dialogs.confirmations.cancelLessonDescription')}
          actionButton={{
            isLoading: cancelMutation.isPending,
            isDisabled: cancelMutation.isPending,
            label: t('dialogs.buttons.continue'),
            onClick: async () =>
              await cancelMutation.mutateAsync({
                course_id: props.course_id,
                lesson_id: props.lesson_id,
              }),
          }}
          cancelButton={{
            label: t('dialogs.buttons.cancel'),
            onClick: () => closeModal(),
          }}
        />,
        {}
      );
    },
    []
  );

  // Toggle lesson completion status (mark as completed or revert to scheduled)
  const onToggleCompletion = useCallback(
    async (props: {
      course_id: string;
      lesson_id: string;
      newStatus: LessonStatus;
    }) => {
      try {
        await lessonApi.update(props.lesson_id, {
          status: props.newStatus,
        });

        const course = await courseApi.getOne(props.course_id);

        // Update record in the store
        store.updateCourse(course.data.data);

        toast.success(
          props.newStatus === LessonStatus.COMPLETED
            ? t('toast.success.lessonCompleted')
            : t('toast.success.lessonMarkedScheduled')
        );
      } catch (error) {
        // Handle backend error messages (e.g., pending attendances)
        if (isAxiosError(error) && error.response?.data?.message) {
          showAlert({
            title: t('dialogs.titles.cannotComplete'),
            description: error.response.data.message,
          });
        } else {
          showError(t('toast.errors.updateFailed'), {
            title: t('error'),
          });
        }
      }
    },
    [store, t, showAlert, showError]
  );

  // View lesson history
  const onViewHistory = useCallback(
    (lesson: TLesson) => {
      openModal(
        <LessonHistoryModal
          lessonId={lesson.id}
          onClose={() => closeModal()}
        />,
        { size: '5xl' }
      );
    },
    [openModal, closeModal]
  );

  const columns = React.useMemo(
    () =>
      getColumns({
        data: props.lessons,
        sortConfig,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onChecked: handleRowSelect,
        handleSelectAll,
        onViewHistory,
        t,
        locale,
        // Permission-protected actions: only pass handlers if user has permission
        onDeleteItem: canDelete ? deletePrompt : undefined,
        onArchiveItem: canUpdate ? archivePrompt : undefined,
        onRestoreItem: canUpdate ? restorePrompt : undefined,
        onCancelItem: canUpdate ? cancelPrompt : undefined,
        onToggleCompletion: canUpdate ? onToggleCompletion : undefined,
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
      locale,
      canUpdate,
      canDelete,
    ]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } =
    useColumn(columns);

  const minColumnWidth = !tableData.length
    ? 0
    : visibleColumns.reduce((acc, col) => acc + col.width || 0, 0);

  return (
    <>
      <ControlledTable
        variant="modern"
        data={tableData}
        isLoading={isLoading || props.isLoading}
        showLoadingText={true}
        scroll={{ x: minColumnWidth, y: 600 }}
        // @ts-ignore
        columns={visibleColumns}
        paginatorOptions={{
          pageSize,
          setPageSize,
          total: totalItems,
          current: currentPage,
          onChange: (page: number) => handlePaginate(page),
        }}
        {...(!props.hideFilterOptions && {
          filterOptions: {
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
            hideColumToggle: true,
            mediumScreen: '100px',
          },
        })}
        {...(!props.hideFilterElement &&
          props.course && {
            filterElement: (
              <FilterElement
                course={props.course}
                isFiltered={isFiltered}
                filters={filters}
                updateFilter={updateFilter}
                handleReset={handleReset}
              />
            ),
          })}
        // tableFooter={
        //   <TableFooter
        //     checkedItems={selectedRowKeys}
        //     handleDelete={(ids: string[]) => {
        //       setSelectedRowKeys([]);
        //       handleDelete(ids);
        //     }}
        //   ></TableFooter>
        // }
        className="overflow-hidden rounded-md border border-gray-200 text-sm shadow-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0"
      />
    </>
  );
}
