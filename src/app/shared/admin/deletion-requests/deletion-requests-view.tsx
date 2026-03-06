'use client';

import React, { useState, useMemo } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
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
import FilterElement from './filter-element';
import ConfirmActionModal from './confirm-action-modal';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PiCheckCircle } from 'react-icons/pi';
import { formatDateWithLocale } from '@/utils/format-date-i18n';
import { useTable, type FilterState } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import { getLocalTimeZone } from '@internationalized/date';

const DELETION_REQUESTS_KEY = 'deletion-requests';

const initialFilterState: FilterState = {
  status: { type: 'array', value: [] },
  userType: { type: 'array', value: [] },
  requestDate: { type: 'date', value: [null, null] },
};

function applyFilters(
  data: Notification[],
  filters: FilterState,
  searchTerm: string
): Notification[] {
  let filtered = [...data];

  // Status filter
  const statusValues = filters?.status?.value;
  if (statusValues?.length && statusValues.some((v: string) => v !== '')) {
    filtered = filtered.filter((item) => {
      const metadata = item.metadata;
      if (!isDeletionRequestMetadata(metadata)) return false;
      const resolvedAction = metadata.resolvedAction;
      if (!resolvedAction) {
        return statusValues.includes('pending');
      }
      return statusValues.includes(resolvedAction);
    });
  }

  // User type filter
  const userTypeValues = filters?.userType?.value;
  if (
    userTypeValues?.length &&
    userTypeValues.some((v: string) => v !== '')
  ) {
    filtered = filtered.filter((item) => {
      const metadata = item.metadata;
      if (!isDeletionRequestMetadata(metadata)) return false;
      return userTypeValues.includes(metadata.userType);
    });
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

  // Search term
  if (searchTerm) {
    const term = searchTerm.toLowerCase();
    filtered = filtered.filter((item) => {
      const metadata = item.metadata;
      if (!isDeletionRequestMetadata(metadata)) return false;
      return (
        metadata.userName.toLowerCase().includes(term) ||
        metadata.userEmail.toLowerCase().includes(term) ||
        (metadata.reason && metadata.reason.toLowerCase().includes(term))
      );
    });
  }

  return filtered;
}

export default function DeletionRequestsView() {
  const t = useTranslations('deletionRequests');
  const locale = useLocale() as 'de' | 'en';
  const queryClient = useQueryClient();
  const { openModal, closeModal, closeAll } = useStackedModal();
  const { showError } = useFeedbackModal();

  // Fetch all non-archived deletion request notifications
  const {
    data,
    isLoading: isQueryLoading,
  } = useQuery({
    queryKey: [DELETION_REQUESTS_KEY],
    queryFn: async () => {
      const response = await notificationsApiHelper.getAll({
        page: 1,
        pageSize: 1000,
        type: NotificationType.WARNING,
        priority: NotificationPriority.HIGH,
        is_archived: false,
      });
      return response.data;
    },
  });

  // Filter for actual deletion requests only
  const allDeletionRequests = useMemo(() => {
    if (!data?.data?.notifications) return [];
    return data.data.notifications.filter((notification) =>
      isDeletionRequestMetadata(notification.metadata)
    );
  }, [data]);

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
  } = useTable(allDeletionRequests, pageSize, applyFilters, initialFilterState);

  // Approve mutation (soft delete the account)
  const approveMutation = useMutation({
    mutationFn: async (notification: Notification) => {
      if (!isDeletionRequestMetadata(notification.metadata)) {
        throw new Error('Invalid notification metadata');
      }
      if (!notification.entity_id) {
        throw new Error('No account ID found in notification');
      }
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
      await notificationsApiHelper.resolveDeletionRequest(notification.entity_id, 'approved');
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

  // Reject mutation (archive the notification without deleting account)
  const rejectMutation = useMutation({
    mutationFn: async ({
      notification,
      rejectionReason,
    }: {
      notification: Notification;
      rejectionReason?: string;
    }) => {
      if (!notification.entity_id) {
        throw new Error('No account ID found in notification');
      }
      await notificationsApiHelper.resolveDeletionRequest(
        notification.entity_id,
        'rejected',
        rejectionReason
      );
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
  function handleApprove(notification: Notification) {
    openModal(
      <ConfirmActionModal
        notification={notification}
        actionType="approve"
        onConfirm={() => approveMutation.mutate(notification)}
        onCancel={closeModal}
        t={t}
        locale={locale}
      />,
      { size: 'md' }
    );
  }

  // Handle reject action
  function handleReject(notification: Notification) {
    openModal(
      <ConfirmActionModal
        notification={notification}
        actionType="reject"
        onConfirm={(rejectionReason) =>
          rejectMutation.mutate({ notification, rejectionReason })
        }
        onCancel={closeModal}
        t={t}
        locale={locale}
      />,
      { size: 'md' }
    );
  }

  // Handle view details
  function handleView(notification: Notification) {
    // Mark as read when viewing
    if (!notification.is_read) {
      notificationsApiHelper.markAsRead(notification.id).then(() => {
        queryClient.invalidateQueries({ queryKey: [DELETION_REQUESTS_KEY] });
      });
    }

    const metadata = notification.metadata;
    if (!isDeletionRequestMetadata(metadata)) return;

    const resolved = !!metadata.resolvedAction;

    openModal(
      <div>
        <h3 className="mb-4 text-lg font-semibold">{t('viewModal.title')}</h3>
        <div className="space-y-4">
          {/* Status badge at top */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-500">
              {t('columns.status')}:
            </span>
            <Badge
              variant="flat"
              color={
                metadata.resolvedAction === 'approved'
                  ? 'success'
                  : metadata.resolvedAction === 'rejected'
                    ? 'danger'
                    : 'warning'
              }
            >
              {metadata.resolvedAction === 'approved'
                ? t('status.approved')
                : metadata.resolvedAction === 'rejected'
                  ? t('status.rejected')
                  : t('status.pending')}
            </Badge>
          </div>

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
                  {formatDateWithLocale(notification.created_at, 'dd.MM.yyyy HH:mm', locale)}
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
          {metadata.rejectionReason && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
              <h4 className="mb-2 font-medium text-amber-900">
                {t('viewModal.rejectionReason')}
              </h4>
              <p className="text-sm text-amber-800">
                {metadata.rejectionReason}
              </p>
            </div>
          )}
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={closeModal}>
              {t('viewModal.close')}
            </Button>
            {!resolved && (
              <>
                <Button
                  color="danger"
                  onClick={() => handleApprove(notification)}
                >
                  {t('actions.approve')}
                </Button>
                <Button
                  color="warning"
                  onClick={() => handleReject(notification)}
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
  }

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
    'deletion-requests-table'
  );

  // Pending count
  const pendingCount = useMemo(() => {
    return allDeletionRequests.filter((notification) => {
      const metadata = notification.metadata;
      return isDeletionRequestMetadata(metadata) && !metadata.resolvedAction;
    }).length;
  }, [allDeletionRequests]);

  return (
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

      {/* Pending count badge */}
      {pendingCount > 0 && (
        <div className="mb-4">
          <Badge variant="flat" color="warning">
            {pendingCount} {t('pendingCount')}
          </Badge>
        </div>
      )}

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
  );
}
