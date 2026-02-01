'use client';

import { useState, useMemo, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import PageHeader from '@/app/shared/page-header';
import ControlledTable from '@/components/controlled-table';
import notificationsApiHelper from '@/data/api/helper/notifications';
import { retentionApi } from '@/data/api/helper/retention';
import {
  Notification,
  NotificationType,
  NotificationPriority,
  isDeletionRequestMetadata,
} from '@/types/notifications';
import { getColumns } from './columns';
import ConfirmActionModal from './confirm-action-modal';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  PiArrowCounterClockwise,
  PiCheckCircle,
  PiFunnel,
} from 'react-icons/pi';
import cn from '@/utils/class-names';

// Query key for deletion requests
const DELETION_REQUESTS_KEY = 'deletion-requests';

export default function DeletionRequestsView() {
  const t = useTranslations('deletionRequests');
  const queryClient = useQueryClient();
  const { openModal, closeModal } = useStackedModal();
  const { showError } = useFeedbackModal();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showOnlyPending, setShowOnlyPending] = useState(true);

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

  // Fetch notifications (filtered for deletion requests)
  const { data, isLoading, refetch } = useQuery({
    queryKey: [DELETION_REQUESTS_KEY, currentPage, pageSize, showOnlyPending],
    queryFn: async () => {
      const response = await notificationsApiHelper.getAll({
        page: currentPage,
        pageSize,
        type: NotificationType.WARNING,
        priority: NotificationPriority.HIGH,
        is_read: showOnlyPending ? false : undefined,
        is_archived: false,
      });
      return response.data;
    },
  });

  // Filter for actual deletion requests (check metadata)
  const deletionRequests = useMemo(() => {
    if (!data?.data?.notifications) return [];
    return data.data.notifications.filter((notification) =>
      isDeletionRequestMetadata(notification.metadata)
    );
  }, [data]);

  const pagination = data?.data?.pagination;

  // Approve mutation (soft delete the account)
  const approveMutation = useMutation({
    mutationFn: async (notification: Notification) => {
      if (!isDeletionRequestMetadata(notification.metadata)) {
        throw new Error('Invalid notification metadata');
      }
      // The entity_id contains the account ID to delete
      if (!notification.entity_id) {
        throw new Error('No account ID found in notification');
      }
      // Use retention API to soft-delete the account
      const result = await retentionApi.deleteEntity(
        'Account',
        notification.entity_id,
        {
          reason: `Account deletion requested by user: ${
            notification.metadata.reason || 'No reason provided'
          }`,
          forceSoftDelete: true,
        }
      );
      // Mark notification as read and archive it
      await notificationsApiHelper.markAsRead(notification.id);
      await notificationsApiHelper.archive(notification.id);
      return result;
    },
    onSuccess: (_, notification) => {
      const metadata = notification.metadata;
      if (isDeletionRequestMetadata(metadata)) {
        toast.success(
          t('toast.approveSuccess', { userName: metadata.userName })
        );
      }
      queryClient.invalidateQueries({ queryKey: [DELETION_REQUESTS_KEY] });
      closeModal();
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

  // Reject mutation (archive the notification without deleting account)
  const rejectMutation = useMutation({
    mutationFn: async (notification: Notification) => {
      // Mark as read and archive to reject
      await notificationsApiHelper.markAsRead(notification.id);
      await notificationsApiHelper.archive(notification.id);
      return notification;
    },
    onSuccess: (notification) => {
      const metadata = notification.metadata;
      if (isDeletionRequestMetadata(metadata)) {
        toast.success(
          t('toast.rejectSuccess', { userName: metadata.userName })
        );
      }
      queryClient.invalidateQueries({ queryKey: [DELETION_REQUESTS_KEY] });
      closeModal();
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
    (notification: Notification) => {
      openModal(
        <ConfirmActionModal
          notification={notification}
          actionType="approve"
          onConfirm={() => approveMutation.mutate(notification)}
          onCancel={closeModal}
          isLoading={approveMutation.isPending}
          t={t}
        />,
        { size: 'md' }
      );
    },
    [openModal, closeModal, approveMutation, t]
  );

  // Handle reject action
  const handleReject = useCallback(
    (notification: Notification) => {
      openModal(
        <ConfirmActionModal
          notification={notification}
          actionType="reject"
          onConfirm={() => rejectMutation.mutate(notification)}
          onCancel={closeModal}
          isLoading={rejectMutation.isPending}
          t={t}
        />,
        { size: 'md' }
      );
    },
    [openModal, closeModal, rejectMutation, t]
  );

  // Handle view details
  const handleView = useCallback(
    (notification: Notification) => {
      // Mark as read when viewing
      notificationsApiHelper.markAsRead(notification.id).then(() => {
        queryClient.invalidateQueries({ queryKey: [DELETION_REQUESTS_KEY] });
      });

      const metadata = notification.metadata;
      if (!isDeletionRequestMetadata(metadata)) return;

      openModal(
        <div className="p-6">
          <h3 className="mb-4 text-lg font-semibold">{t('viewModal.title')}</h3>
          <div className="space-y-4">
            <div className="rounded-lg bg-gray-50 p-4">
              <h4 className="mb-3 font-medium text-gray-900">
                {t('viewModal.userInfo')}
              </h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-500">
                    {t('confirmModal.name')}:
                  </span>
                  <span className="ml-2 font-medium">{metadata.userName}</span>
                </div>
                <div>
                  <span className="text-gray-500">
                    {t('confirmModal.email')}:
                  </span>
                  <span className="ml-2 font-medium">{metadata.userEmail}</span>
                </div>
                <div>
                  <span className="text-gray-500">
                    {t('confirmModal.type')}:
                  </span>
                  <span className="ml-2 font-medium">
                    {metadata.userType === 'student'
                      ? t('userType.student')
                      : t('userType.instructor')}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">
                    {t('confirmModal.requestDate')}:
                  </span>
                  <span className="ml-2 font-medium">
                    {metadata.requestDate}
                  </span>
                </div>
              </div>
            </div>
            {metadata.reason && (
              <div className="rounded-lg bg-gray-50 p-4">
                <h4 className="mb-2 font-medium text-gray-900">
                  {t('confirmModal.reason')}
                </h4>
                <p className="text-sm text-gray-700">{metadata.reason}</p>
              </div>
            )}
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={closeModal}>
                {t('viewModal.close')}
              </Button>
              <Button
                color="danger"
                onClick={() => {
                  closeModal();
                  handleApprove(notification);
                }}
              >
                {t('actions.approve')}
              </Button>
              <Button
                color="warning"
                onClick={() => {
                  closeModal();
                  handleReject(notification);
                }}
              >
                {t('actions.reject')}
              </Button>
            </div>
          </div>
        </div>,
        { size: 'lg' }
      );
    },
    [openModal, closeModal, handleApprove, handleReject, queryClient, t]
  );

  // Table columns
  const columns = useMemo(
    () =>
      getColumns({
        data: deletionRequests,
        onApprove: handleApprove,
        onReject: handleReject,
        onView: handleView,
        isApproving: approveMutation.isPending,
        isRejecting: rejectMutation.isPending,
        t,
      }),
    [
      deletionRequests,
      handleApprove,
      handleReject,
      handleView,
      approveMutation.isPending,
      rejectMutation.isPending,
      t,
    ]
  );

  // Handle pagination
  const handlePaginate = (page: number) => {
    setCurrentPage(page);
  };

  const pendingCount = deletionRequests.filter((n) => !n.is_read).length;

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
            onClick={() => setShowOnlyPending(!showOnlyPending)}
            className={cn(
              showOnlyPending && 'border-primary bg-primary-50 text-primary'
            )}
          >
            <PiFunnel className="mr-1.5 h-4 w-4" />
            {showOnlyPending ? t('filter.showAll') : t('filter.showPending')}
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
            <PiCheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-500" />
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
        <ControlledTable
          isLoading={isLoading}
          data={deletionRequests}
          // @ts-expect-error - ControlledTable columns type mismatch with rc-table ColumnType generic
          columns={columns}
          variant="modern"
          className="overflow-hidden rounded-md border border-gray-200 text-sm shadow-sm [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0"
          paginatorOptions={{
            pageSize,
            setPageSize,
            total: pagination?.totalItems || 0,
            current: currentPage,
            onChange: handlePaginate,
          }}
          tableFooter={null}
        />

        {/* Empty state */}
        {!isLoading && deletionRequests.length === 0 && (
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
