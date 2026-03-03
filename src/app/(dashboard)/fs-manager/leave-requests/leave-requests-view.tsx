'use client';

import { useState, useMemo, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import PageHeader from '@/app/shared/page-header';
import ControlledTable from '@/components/controlled-table';
import {
  leaveRequestApiHelper,
  type LeaveRequest,
  type LeaveRequestStatus,
} from '@/data/api/helper/fahrschule/leave-request';
import { getColumns } from './columns';
import ConfirmActionModal from './confirm-action-modal';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  PiArrowCounterClockwise,
  PiCheckCircle,
  PiFunnel,
  PiCalendarBlank,
} from 'react-icons/pi';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import cn from '@/utils/class-names';

const LEAVE_REQUESTS_KEY = 'leave-requests';

export default function LeaveRequestsView() {
  const t = useTranslations('leaveRequests');
  const queryClient = useQueryClient();
  const { openModal, closeModal, closeAll } = useStackedModal();
  const { showError } = useFeedbackModal();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState<
    LeaveRequestStatus | 'ALL'
  >('ALL');

  const pageHeader = {
    title: t('pageHeader.title'),
    breadcrumb: [
      {
        href: '/',
        name: t('pageHeader.breadcrumbHome'),
      },
      {
        href: '/fs-manager',
        name: t('pageHeader.breadcrumbFsManager'),
      },
      {
        name: t('pageHeader.breadcrumbCurrent'),
      },
    ],
  };

  // Fetch leave requests
  const { data, isLoading, refetch } = useQuery({
    queryKey: [
      LEAVE_REQUESTS_KEY,
      currentPage,
      pageSize,
      statusFilter,
    ],
    queryFn: async () => {
      const params: { page: number; pageSize: number; status?: LeaveRequestStatus } = {
        page: currentPage,
        pageSize,
      };
      if (statusFilter !== 'ALL') {
        params.status = statusFilter;
      }
      const response = await leaveRequestApiHelper.getAll(params);
      return response.data;
    },
  });

  const leaveRequests = useMemo(() => data?.data ?? [], [data]);
  const total = data?.total ?? 0;

  // Pending count (from current data or separate count)
  const pendingCount = useMemo(() => {
    if (statusFilter === 'PENDING') return total;
    return leaveRequests.filter((r) => r.status === 'PENDING').length;
  }, [leaveRequests, total, statusFilter]);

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

  // Handle approve action
  const handleApprove = useCallback(
    (request: LeaveRequest) => {
      openModal(
        <ConfirmActionModal
          request={request}
          actionType="approve"
          onConfirm={(notes) =>
            approveMutation.mutate({ request, notes })
          }
          onCancel={closeModal}
          t={t}
        />,
        { size: 'md' }
      );
    },
    [openModal, closeModal, approveMutation, t]
  );

  // Handle reject action
  const handleReject = useCallback(
    (request: LeaveRequest) => {
      openModal(
        <ConfirmActionModal
          request={request}
          actionType="reject"
          onConfirm={(notes) =>
            rejectMutation.mutate({ request, notes })
          }
          onCancel={closeModal}
          t={t}
        />,
        { size: 'md' }
      );
    },
    [openModal, closeModal, rejectMutation, t]
  );

  // Handle view details
  const handleView = useCallback(
    (request: LeaveRequest) => {
      const instructorName = request.instructor
        ? `${request.instructor.first_name} ${request.instructor.last_name}`
        : '-';
      const isPending = request.status === 'PENDING';

      openModal(
        <div>
          <h3 className="mb-4 text-lg font-semibold">
            {t('viewModal.title')}
          </h3>
          <div className="space-y-4">
            {/* Status badge */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-500">
                {t('columns.status')}:
              </span>
              <Badge
                variant="flat"
                color={
                  request.status === 'APPROVED'
                    ? 'success'
                    : request.status === 'REJECTED'
                      ? 'danger'
                      : request.status === 'CANCELLED'
                        ? 'secondary'
                        : 'warning'
                }
              >
                {t(`status.${request.status}`)}
              </Badge>
            </div>

            {/* Request Info */}
            <div className="rounded-lg bg-gray-50 p-4">
              <h4 className="mb-3 font-medium text-gray-900">
                {t('viewModal.requestInfo')}
              </h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-500">
                    {t('columns.instructor')}:
                  </span>
                  <span className="ml-2 font-medium">{instructorName}</span>
                </div>
                <div>
                  <span className="text-gray-500">
                    {t('columns.leaveType')}:
                  </span>
                  <span className="ml-2 font-medium">
                    {t(`leaveType.${request.leave_type}`)}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">
                    {t('columns.dateRange')}:
                  </span>
                  <span className="ml-2 font-medium">
                    {format(new Date(request.start_date), 'dd.MM.yyyy', {
                      locale: de,
                    })}{' '}
                    –{' '}
                    {format(new Date(request.end_date), 'dd.MM.yyyy', {
                      locale: de,
                    })}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">{t('columns.days')}:</span>
                  <span className="ml-2 font-medium">
                    {request.total_days}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">
                    {t('columns.createdAt')}:
                  </span>
                  <span className="ml-2 font-medium">
                    {format(new Date(request.created_at), 'dd.MM.yyyy HH:mm', {
                      locale: de,
                    })}
                  </span>
                </div>
                {request.responded_at && (
                  <div>
                    <span className="text-gray-500">
                      {t('viewModal.respondedAt')}:
                    </span>
                    <span className="ml-2 font-medium">
                      {format(
                        new Date(request.responded_at),
                        'dd.MM.yyyy HH:mm',
                        { locale: de }
                      )}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Notes */}
            {request.notes && (
              <div className="rounded-lg bg-gray-50 p-4">
                <h4 className="mb-2 font-medium text-gray-900">
                  {t('columns.notes')}
                </h4>
                <p className="text-sm text-gray-700">{request.notes}</p>
              </div>
            )}

            {/* Reviewer notes */}
            {request.reviewer_notes && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                <h4 className="mb-2 font-medium text-amber-900">
                  {request.status === 'REJECTED'
                    ? t('viewModal.rejectionReason')
                    : t('viewModal.reviewerNotes')}
                </h4>
                <p className="text-sm text-amber-800">
                  {request.reviewer_notes}
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={closeModal}>
                {t('viewModal.close')}
              </Button>
              {isPending && (
                <>
                  <Button
                    color="success"
                    onClick={() => handleApprove(request)}
                  >
                    {t('actions.approve')}
                  </Button>
                  <Button
                    color="danger"
                    onClick={() => handleReject(request)}
                  >
                    {t('actions.reject')}
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>,
        { size: 'lg' }
      );
    },
    [openModal, closeModal, handleApprove, handleReject, t]
  );

  // Table columns
  const columns = useMemo(
    () =>
      getColumns({
        data: leaveRequests,
        onApprove: handleApprove,
        onReject: handleReject,
        onView: handleView,
        t,
      }),
    [leaveRequests, handleApprove, handleReject, handleView, t]
  );

  const handlePaginate = (page: number) => {
    setCurrentPage(page);
  };

  const toggleFilter = () => {
    if (statusFilter === 'ALL') {
      setStatusFilter('PENDING');
    } else {
      setStatusFilter('ALL');
    }
    setCurrentPage(1);
  };

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="flex items-center gap-3">
          {pendingCount > 0 && (
            <Badge variant="flat" color="warning">
              {pendingCount} {t('pendingCount')}
            </Badge>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={toggleFilter}
            className={cn(
              statusFilter === 'PENDING' &&
                'border-primary bg-primary-50 text-primary'
            )}
          >
            <PiFunnel className="mr-1.5 h-4 w-4" />
            {statusFilter === 'PENDING'
              ? t('filter.showAll')
              : t('filter.showPending')}
          </Button>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <PiArrowCounterClockwise className="mr-1.5 h-4 w-4" />
            {t('refresh')}
          </Button>
        </div>
      </PageHeader>

      <div className="mt-6">
        {/* Info Card */}
        <div className="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-4">
          <div className="flex items-start gap-3">
            <PiCalendarBlank className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-500" />
            <div>
              <h4 className="mb-1 font-medium text-blue-900">
                {t('infoCard.title')}
              </h4>
              <p className="text-sm text-blue-700">
                {t('infoCard.description')}
              </p>
            </div>
          </div>
        </div>

        {/* Table */}
        {(isLoading || leaveRequests.length > 0) && (
          <ControlledTable
            isLoading={isLoading}
            data={leaveRequests}
            // @ts-expect-error - ControlledTable columns type mismatch with rc-table ColumnType generic
            columns={columns}
            variant="modern"
            className="overflow-hidden rounded-md border border-gray-200 text-sm shadow-sm [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0"
            paginatorOptions={{
              pageSize,
              setPageSize,
              total,
              current: currentPage,
              onChange: handlePaginate,
            }}
            tableFooter={null}
          />
        )}

        {/* Empty state */}
        {!isLoading && leaveRequests.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <PiCheckCircle className="mb-4 h-16 w-16 text-green-400" />
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              {t('emptyState.title')}
            </h3>
            <p className="max-w-md text-gray-500">
              {t('emptyState.description')}
            </p>
          </div>
        )}
      </div>
    </>
  );
}
