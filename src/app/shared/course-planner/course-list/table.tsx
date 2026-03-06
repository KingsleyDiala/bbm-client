'use client';

import React, { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import { getColumns } from '@/app/shared/course-planner/course-list/columns';
import useTrainingCourseStore from 'store/fs-manager/course-planner';
import courseApi from '@/data/api/fs-manager/kursplanner-api';
import toast from 'react-hot-toast';
import { IFilterState } from '@/app/(dashboard)/fs-manager/students/student-table';
import { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { getLocalTimeZone } from '@internationalized/date';
import toISODateFormat from '@/utils/to-iso-date-format';
import { useQuery } from '@tanstack/react-query';
import CourseLessonView from '@/app/(dashboard)/fs-manager/course-planner/[[...id]]/lesson/view';
import { useOpenLessonModal } from '@/app/(dashboard)/fs-manager/course-planner/[[...id]]/lesson/create-edit/open-lesson-modal';
import { TLesson } from '@/data/api/helper/fahrschule/lesson';
import CoursePlanContainerView from '@/app/(dashboard)/fs-manager/course-planner/[[...id]]/create-edit/components/container';
import { QUERY_KEYS } from '@/config/query-config';
import { useStackedModal } from '../../modal-views/modal-stack/use-modal-stack';
import { useConfirmationModal } from '@/hooks/use-confirmation-modal';
import { useCommonTranslation } from '@/hooks/use-translation';
import { CourseDetailsModal } from '@/app/shared/course-planner/course-details-modal';
import { CourseHistoryModal } from '@/components/audit/course-history-modal';

import { getCourseProtectionStatus } from '@/utils/lesson-protection';
import { useAlert } from '@/hooks/use-alert';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import ArchiveConfirmationModal from '@/components/ui/archive-confirmation-modal';
import RestoreConfirmationModal from '@/components/ui/restore-confirmation-modal';
import CourseExportModal from './export-modal';
import { Button } from '@/components/ui/button';
import { PiArrowLineUpBold } from 'react-icons/pi';

const FilterElement = dynamic(
  () => import('@/app/shared/course-planner/course-list/filter-element'),
  { ssr: false }
);
const TableFooter = dynamic(() => import('@/app/shared/table-footer'), {
  ssr: false,
});

const filterState: IFilterState = {
  date: { type: 'date', value: [null, null] },
  endDate: { type: 'date', value: [null, null] },
  status: {
    type: 'array',
    value: ['UPCOMING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
  },
  branch: { type: 'array', value: [] },
};

export default function CourseTable() {
  const [pageSize, setPageSize] = useState(15);
  const store = useTrainingCourseStore();
  const { openModal, closeModal } = useStackedModal();
  const confirmationModal = useConfirmationModal();
  const showAlert = useAlert();
  const { t } = useCommonTranslation();
  const openLessonModal = useOpenLessonModal();
  const { canCreate, canUpdate, canDelete } = useEntityPermissions('lessons');
  const { showError } = useFeedbackModal();

  // Fetch courses
  const apiRequest = useQuery({
    queryKey: [QUERY_KEYS.COURSES],
    queryFn: courseApi.getAll,
  });

  // Update store when courses data is fetched
  React.useEffect(() => {
    if (apiRequest.data) {
      // Handle nested API response structure
      // response = axios response, response.data = ApiResponse, response.data.data = courses array
      const courses = apiRequest.data?.data?.data;

      if (Array.isArray(courses)) {
        store.setCourses(courses as TTrainingCourse[]);
      } else {
        console.warn('Courses is not an array:', courses);
        store.setCourses([]);
      }
    }
  }, [apiRequest.data]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle error
  React.useEffect(() => {
    if (apiRequest.error) {
      const error = apiRequest.error as any;
      const message =
        error?.response?.data?.message ||
        t('toast.errors.loadError');
      showError(message, {
        title: t('error'),
      });
      store.setCourses([]);
    }
  }, [apiRequest.error, showError, t]); // eslint-disable-line react-hooks/exhaustive-deps

  // Filter function
  const applyFilters = (
    data: TTrainingCourse[],
    filters: FilterState,
    searchTerm: string
  ) => {
    const result = data.filter((item) => {
      // Filter by branch
      if (
        filters?.branch?.value?.length &&
        filters.branch.value.some((value: string) => value !== '')
      ) {
        if (!filters.branch.value?.includes(item.branch?.id)) {
          return false;
        }
      }

      // Filter by status (case-insensitive)
      if (
        filters?.status?.value?.length &&
        filters.status.value.some((value: string) => value !== '')
      ) {
        const statusMatches = filters.status.value.some(
          (filterStatus: string) =>
            filterStatus?.toLowerCase() === item.status?.toLowerCase()
        );
        if (!statusMatches) {
          return false;
        }
      }

      // Filter by date range
      if (filters?.date?.value?.length === 2) {
        const [startDate, endDate] = filters.date.value;
        if (startDate && endDate) {
          const itemDate = new Date(item.start_date);
          if (
            itemDate < new Date(startDate?.toDate(getLocalTimeZone())) || // Item date is before the start date
            itemDate > new Date(endDate?.toDate(getLocalTimeZone())) // Item date is after the end date
          ) {
            return false;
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

    return result;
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
    handleRowSelect,
    handleSelectAll,
    handleDelete,
    handleReset,
  } = useTable(store.courses, pageSize, applyFilters, filterState);

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onDeleteItem = useCallback(
    async (id: string) => {
      try {
        await courseApi.deleteCourse(id);
        store.removeCourse(id);
        handleDelete(id);
        closeModal();
        toast.success(t('toast.success.deleted'));
      } catch (error: any) {
        closeModal();
        showError(
          error?.response?.data?.message || t('dialogs.errors.deleteError'),
          { title: t('error') }
        );
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [showError, t, closeModal]
  );

  const onArchiveItem = useCallback(
    async (id: string) => {
      try {
        const response = await courseApi.update(id, {
          archived_at: toISODateFormat(new Date().toISOString()),
          status: 'ARCHIVED',
        });
        store.updateCourse(response.data.data);
        closeModal();
        toast.success(t('toast.success.archived'));
      } catch (error: any) {
        closeModal();
        showError(
          error?.response?.data?.message || t('dialogs.errors.archiveError'),
          { title: t('error') }
        );
      }
    },
    [showError, t, closeModal]
  );

  const onRestoreItem = useCallback(
    async (id: string) => {
      try {
        const response = await courseApi.update(id, {
          archived_at: null,
          status: 'UPCOMING',
        });
        store.updateCourse(response.data.data);
        closeModal();
        toast.success(t('toast.success.restored'));
      } catch (error: any) {
        closeModal();
        showError(
          error?.response?.data?.message || t('dialogs.errors.restoreError'),
          { title: t('error') }
        );
      }
    },
    [showError, t, closeModal]
  );

  const onCourseInfo = (lessons: TLesson[], course: TTrainingCourse) => {
    openModal(
      <CourseLessonView
        course={course}
        lessons={lessons}
        closeModal={closeModal}
        refetch={apiRequest.refetch}
      />,
      {
        scrollBehavior: 'inside',
        className: ' max-w-[1400px]',
      }
    );
  };

  const onUpdate = React.useCallback(
    (course: TTrainingCourse) => {
      openModal(
        <CoursePlanContainerView course={course} onClose={closeModal} />,
        {
          className: 'max-w-[1000px]',
        }
      );
    },
    [store.courses]
  );

  const onViewDetails = React.useCallback(
    (course: TTrainingCourse) => {
      openModal(
        <CourseDetailsModal course={course} closeModal={closeModal} />,
        {
          size: '5xl',
        }
      );
    },
    [openModal, closeModal]
  );

  const handleConfirmArchive = useCallback(
    async (id: string) => {
      // Find the course to get lesson, signature, and student counts
      const course = store.courses.find((c) => c.id === id);
      const lessonCount = course?.lessons?.length || 0;
      const studentCount = course?.students?.length || 0;
      const signedAttendanceCount =
        course?.lessons?.reduce((count, lesson) => {
          return (
            count +
            (lesson.attendances?.filter((a) => a.signature_id || a.signed_at)
              ?.length || 0)
          );
        }, 0) || 0;

      // Build description with counts
      let description = t('dialogs.confirmations.archiveWithId', { id });
      if (lessonCount > 0 || signedAttendanceCount > 0 || studentCount > 0) {
        description =
          t('dialogs.confirmations.archiveCourseWithCounts' as any, {
            lessonCount,
            signedCount: signedAttendanceCount,
            studentCount,
          }) ||
          `This will archive the course along with ${lessonCount} lessons (${signedAttendanceCount} have signed attendance records). ${studentCount} students are enrolled. Archived courses can be viewed but not modified.`;
      }

      openModal(
        <ArchiveConfirmationModal
          title={t('dialogs.titles.archive')}
          description={description}
          itemName={`ID: ${id}`}
          onConfirm={async () => await onArchiveItem(id)}
          onClose={closeModal}
        />,
        {
          size: 'md',
        }
      );
    },
    [openModal, closeModal, onArchiveItem, t, store.courses]
  );

  const handleConfirmDelete = useCallback(
    async (id: string) => {
      // Find the course to check protection and get counts
      const course = store.courses.find((c) => c.id === id);

      if (course) {
        const protection = getCourseProtectionStatus(course);
        const lessonCount = course.lessons?.length || 0;
        const studentCount = course.students?.length || 0;

        // If protected, show alert instead of confirmation
        if (!protection.canDelete) {
          showAlert({
            title: t('dialogs.titles.cannotDelete' as any) || 'Cannot Delete',
            description: protection.lockReasonKey
              ? t(protection.lockReasonKey as any)
              : t('protection.actionDisabled'),
          });
          return;
        }

        // Build description with counts
        let description = `${t('dialogs.confirmations.deleteWithId', {
          id,
        })} ${t('dialogs.confirmations.proceedWithCaution')}`;
        if (lessonCount > 0 || studentCount > 0) {
          description =
            t('dialogs.confirmations.deleteCourseWithCounts' as any, {
              lessonCount,
              studentCount,
            }) ||
            `This course has ${lessonCount} lessons and ${studentCount} students enrolled. Are you sure you want to delete it?`;
        }

        confirmationModal({
          title: t('dialogs.titles.delete'),
          description,
          onConfirm: async () => await onDeleteItem(id),
          confirmColor: 'danger',
          confirmLabel: t('dialogs.buttons.delete'),
        });
      }
    },
    [confirmationModal, onDeleteItem, t, store.courses, showAlert]
  );

  const handleConfirmRestore = useCallback(
    (id: string) => {
      openModal(
        <RestoreConfirmationModal
          title={t('dialogs.titles.restore')}
          description={t('dialogs.confirmations.restoreWithId', { id })}
          itemName={`ID: ${id}`}
          onConfirm={async () => await onRestoreItem(id)}
          onClose={closeModal}
        />,
        {
          size: 'md',
        }
      );
    },
    [openModal, closeModal, onRestoreItem, t]
  );

  const onAddLesson = React.useCallback(
    (course: TTrainingCourse) => {
      openLessonModal({ course });
    },
    [openLessonModal]
  );

  const onViewHistory = React.useCallback(
    (course: TTrainingCourse) => {
      openModal(
        <CourseHistoryModal courseId={course.id} onClose={closeModal} />,
        {
          size: '5xl',
        }
      );
    },
    [openModal, closeModal]
  );

  const handleExport = () => {
    const selectedCourses = store.courses.filter((c) =>
      selectedRowKeys.includes(c.id)
    );
    openModal(
      <CourseExportModal courses={selectedCourses} onClose={closeModal} />,
      {
        size: 'xl',
      }
    );
  };

  const columns = React.useMemo(
    () =>
      getColumns({
        data: store.courses,
        sortConfig,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onChecked: handleRowSelect,
        handleSelectAll,
        onCourseInfo,
        onViewDetails,
        onViewHistory,
        t,
        // Permission-protected actions: only pass handlers if user has permission
        onUpdate: canUpdate ? onUpdate : undefined,
        onDeleteItem: canDelete ? handleConfirmDelete : undefined,
        onArchiveItem: canUpdate ? handleConfirmArchive : undefined,
        onRestoreItem: canUpdate ? handleConfirmRestore : undefined,
        onAddLesson: canCreate ? onAddLesson : undefined,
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
      canCreate,
      canUpdate,
      canDelete,
    ]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } =
    useColumn(columns);

  const minColumnWidth = visibleColumns.reduce(
    (acc, col) => acc + col.width || 0,
    0
  );

  return (
    <>
      <ControlledTable
        variant="modern"
        data={tableData}
        isLoading={isLoading || apiRequest.isPending}
        showLoadingText={true}
        scroll={{ x: minColumnWidth }}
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
          <TableFooter checkedItems={selectedRowKeys}>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <PiArrowLineUpBold className="me-1.5 h-[17px] w-[17px]" />
              {t('courseExport.button')}
            </Button>
          </TableFooter>
        }
        className="overflow-hidden rounded-md border border-gray-200 text-sm shadow-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0 "
      />
    </>
  );
}
