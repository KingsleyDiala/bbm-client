'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import ControlledTable from '@/components/controlled-table';
import {
  leaveRequestApiHelper,
  type LeaveRequest,
} from '@/data/api/helper/fahrschule/leave-request';
import { getColumns } from './columns';
import FilterElement from './filter-element';
import ConfirmActionModal from './confirm-action-modal';
import ViewLeaveRequestModal from '@/app/(dashboard)/fs-manager/instructors/details/widgets/leave-requests/view-modal';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { PiCheckCircle, PiCalendarBlank } from 'react-icons/pi';
import { useTable, type FilterState } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import { getLocalTimeZone } from '@internationalized/date';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import ApiError from '@/components/ui/api-error';

const LEAVE_REQUESTS_KEY = 'leave-requests';

const initialFilterState: FilterState = {
  status: { type: 'array', value: [] },
  leaveType: { type: 'array', value: [] },
  instructor: { type: 'array', value: [] },
  approver: { type: 'array', value: [] },
  requestDate: { type: 'date', value: [null, null] },
  dateRange: { type: 'date', value: [null, null] },
};

function applyFilters(
  data: LeaveRequest[],
  filters: FilterState,
  searchTerm: string
): LeaveRequest[] {
  let filtered = [...data];

  // Status filter
  const statusValues = filters?.status?.value;
  if (statusValues?.length && statusValues.some((v: string) => v !== '')) {
    filtered = filtered.filter((item) => statusValues.includes(item.status));
  }

  // Leave type filter
  const leaveTypeValues = filters?.leaveType?.value;
  if (
    leaveTypeValues?.length &&
    leaveTypeValues.some((v: string) => v !== '')
  ) {
    filtered = filtered.filter((item) =>
      leaveTypeValues.includes(item.leave_type)
    );
  }

  // Instructor filter
  const instructorValues = filters?.instructor?.value;
  if (
    instructorValues?.length &&
    instructorValues.some((v: string) => v !== '')
  ) {
    filtered = filtered.filter((item) =>
      instructorValues.includes(item.instructor_id)
    );
  }

  // Approver filter
  const approverValues = filters?.approver?.value;
  if (
    approverValues?.length &&
    approverValues.some((v: string) => v !== '')
  ) {
    filtered = filtered.filter(
      (item) => item.reviewer_id && approverValues.includes(item.reviewer_id)
    );
  }

  // Request date (created_at) filter
  if (filters?.requestDate?.value?.length === 2) {
    const [startDate, endDate] = filters.requestDate.value;
    if (startDate && endDate) {
      const start = new Date(
        startDate.toDate(getLocalTimeZone())
      ).setHours(0, 0, 0, 0);
      const end = new Date(
        endDate.toDate(getLocalTimeZone())
      ).setHours(23, 59, 59, 999);
      filtered = filtered.filter((item) => {
        const createdAt = new Date(item.created_at).getTime();
        return createdAt >= start && createdAt <= end;
      });
    }
  }

  // Leave date range (start_date/end_date) filter
  if (filters?.dateRange?.value?.length === 2) {
    const [startDate, endDate] = filters.dateRange.value;
    if (startDate && endDate) {
      const filterStart = new Date(
        startDate.toDate(getLocalTimeZone())
      ).setHours(0, 0, 0, 0);
      const filterEnd = new Date(
        endDate.toDate(getLocalTimeZone())
      ).setHours(23, 59, 59, 999);
      filtered = filtered.filter((item) => {
        const itemStart = new Date(item.start_date).getTime();
        const itemEnd = new Date(item.end_date).getTime();
        // Include if leave period overlaps with filter range
        return itemStart <= filterEnd && itemEnd >= filterStart;
      });
    }
  }

  // Search term
  if (searchTerm) {
    const term = searchTerm.toLowerCase();
    filtered = filtered.filter((item) => {
      const instructorName = item.instructor
        ? `${item.instructor.first_name} ${item.instructor.last_name}`
        : '';
      return (
        instructorName.toLowerCase().includes(term) ||
        (item.notes && item.notes.toLowerCase().includes(term)) ||
        item.status.toLowerCase().includes(term) ||
        item.leave_type.toLowerCase().includes(term)
      );
    });
  }

  return filtered;
}

export default function LeaveRequestsView() {
  const t = useTranslations('leaveRequests');
  const locale = useLocale() as 'de' | 'en';
  const queryClient = useQueryClient();
  const { openModal, closeModal, closeAll } = useStackedModal();
  const { showError } = useFeedbackModal();

  // Deep-link support: read requestId from URL search params
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const deepLinkRequestId = searchParams.get('requestId');

  // Fetch all leave requests
  const {
    data,
    isLoading: isQueryLoading,
  } = useQuery({
    queryKey: [LEAVE_REQUESTS_KEY],
    queryFn: async () => {
      const response = await leaveRequestApiHelper.getAll({
        page: 1,
        pageSize: 1000,
      });
      return response.data;
    },
  });

  const allLeaveRequests = useMemo(() => data?.data ?? [], [data]);

  const [pageSize, setPageSize] = useState(10);

  // useTable for client-side filtering, searching, pagination
  const {
    isLoading,
    tableData,
    currentPage,
    handlePaginate,
    totalItems,
    searchTerm,
    handleSearch,
    filters,
    updateFilter,
    handleReset,
    isFiltered,
  } = useTable(allLeaveRequests, pageSize, applyFilters, initialFilterState);

  // Handle approve action
  function handleApprove(request: LeaveRequest) {
    openModal(
      <ConfirmActionModal
        request={request}
        actionType="approve"
        onConfirm={(notes) => approveMutation.mutate({ request, notes })}
        onCancel={closeModal}
        t={t}
      />,
      { size: 'md' }
    );
  }

  // Handle reject action
  function handleReject(request: LeaveRequest) {
    openModal(
      <ConfirmActionModal
        request={request}
        actionType="reject"
        onConfirm={(notes) => rejectMutation.mutate({ request, notes })}
        onCancel={closeModal}
        t={t}
      />,
      { size: 'md' }
    );
  }

  // Handle view details
  function handleView(request: LeaveRequest) {
    const instructorName = request.instructor
      ? `${request.instructor.first_name} ${request.instructor.last_name}`
      : '-';

    openModal(
      <ViewLeaveRequestModal
        request={request}
        onClose={closeModal}
        t={t}
        locale={locale as 'de' | 'en'}
        instructorName={instructorName}
        onApprove={handleApprove}
        onReject={handleReject}
      />,
      { size: 'lg' }
    );
  }

  // Deep-link: fetch specific leave request from API and open modal
  const lastProcessedRequestId = useRef<string | null>(null);
  useEffect(() => {
    if (
      deepLinkRequestId &&
      deepLinkRequestId !== lastProcessedRequestId.current
    ) {
      lastProcessedRequestId.current = deepLinkRequestId;
      // Clean URL params immediately to avoid re-processing
      router.replace(pathname);

      // Fetch the record directly from API (don't rely on table data)
      leaveRequestApiHelper
        .getOne(deepLinkRequestId)
        .then((response) => {
          const request = response.data?.data;
          if (request) {
            handleView(request);
          }
        })
        .catch((error) => {
          const status = error?.response?.status || 404;
          openModal(
            <div className="p-4">
              <ApiError
                error={{ status }}
                retry={closeModal}
                width={250}
                height={250}
              />
            </div>,
            { size: 'md' }
          );
        });
    }
  }, [deepLinkRequestId]);

  // Table columns
  const columns = useMemo(
    () =>
      getColumns({
        data: tableData,
        onApprove: handleApprove,
        onReject: handleReject,
        onView: handleView,
        t,
        locale,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tableData, t, locale]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(
    columns,
    'leave-requests-table'
  );

  // Approve mutation
  const approveMutation = useMutation({
    mutationFn: async ({
      request,
      notes,
    }: {
      request: LeaveRequest;
      notes?: string;
    }) => {
      const result = await leaveRequestApiHelper.approve(request.id, {
        reviewer_notes: notes,
      });
      return { result: result.data, request };
    },
    onSuccess: ({ result, request }) => {
      const instructorName = request.instructor
        ? `${request.instructor.first_name} ${request.instructor.last_name}`
        : '';
      toast.success(
        result.message || t('toast.approveSuccess', { instructorName })
      );
      queryClient.invalidateQueries({ queryKey: [LEAVE_REQUESTS_KEY] });
      closeAll();
    },
    onError: (error: any) => {
      showError(
        error?.response?.data?.message ||
          error?.message ||
          t('toast.approveError'),
        { title: t('error') }
      );
    },
  });

  // Reject mutation
  const rejectMutation = useMutation({
    mutationFn: async ({
      request,
      notes,
    }: {
      request: LeaveRequest;
      notes?: string;
    }) => {
      const result = await leaveRequestApiHelper.reject(request.id, {
        reviewer_notes: notes,
      });
      return { result: result.data, request };
    },
    onSuccess: ({ result, request }) => {
      const instructorName = request.instructor
        ? `${request.instructor.first_name} ${request.instructor.last_name}`
        : '';
      toast.success(
        result.message || t('toast.rejectSuccess', { instructorName })
      );
      queryClient.invalidateQueries({ queryKey: [LEAVE_REQUESTS_KEY] });
      closeAll();
    },
    onError: (error: any) => {
      showError(
        error?.response?.data?.message ||
          error?.message ||
          t('toast.rejectError'),
        { title: t('error') }
      );
    },
  });

  return (
    <div className="mt-6">
      {/* Info Card */}
      <div className="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
        <div className="flex items-start gap-3">
          <PiCalendarBlank className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-500 dark:text-blue-400" />
          <div>
            <h4 className="mb-1 font-medium text-blue-900 dark:text-blue-100">
              {t('infoCard.title')}
            </h4>
            <p className="text-sm text-blue-700 dark:text-blue-300">
              {t('infoCard.description')}
            </p>
          </div>
        </div>
      </div>

      {/* Table */}
      {(isLoading || isQueryLoading || tableData.length > 0 || isFiltered) && (
        <ControlledTable
          isLoading={isLoading || isQueryLoading}
          data={tableData}
          // @ts-expect-error - ControlledTable columns type mismatch with rc-table ColumnType generic
          columns={visibleColumns}
          variant="modern"
          className="overflow-hidden rounded-md border border-gray-200 text-sm shadow-sm [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0"
          paginatorOptions={{
            pageSize,
            setPageSize,
            total: totalItems,
            current: currentPage,
            onChange: (page: number) => handlePaginate(page),
          }}
          filterOptions={{
            searchTerm,
            onSearchClear: () => handleSearch(''),
            onSearchChange: (event: React.ChangeEvent<HTMLInputElement>) =>
              handleSearch(event.target.value),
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
              leaveRequests={allLeaveRequests}
            />
          }
          tableFooter={null}
        />
      )}

      {/* Empty state */}
      {!isLoading &&
        !isQueryLoading &&
        tableData.length === 0 &&
        !isFiltered && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <PiCheckCircle className="mb-4 h-16 w-16 text-green-400 dark:text-green-500" />
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              {t('emptyState.title')}
            </h3>
            <p className="max-w-md text-gray-500">
              {t('emptyState.description')}
            </p>
          </div>
        )}
    </div>
  );
}
