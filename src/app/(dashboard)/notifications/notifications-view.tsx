'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { formatDistanceToNow, parseISO, isValid, type Locale } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ActionIcon } from '@/components/ui/action-icon';
import { Text } from '@/components/ui/text';
import { HeaderCell } from '@/components/ui/table';
import cn from '@/utils/class-names';
import ControlledTable from '@/components/controlled-table';
import SelectDropdown from '@/components/ui/select-dropdown';
import { Tooltip } from '@heroui/react';
import {
  PiCheck,
  PiTrash,
  PiX,
  PiWarningCircle,
  PiFileText,
  PiCalendarCheck,
  PiCurrencyDollar,
  PiStudent,
  PiChalkboardTeacher,
  PiBookOpen,
  PiNotePencil,
  PiGear,
  PiInfo,
  PiShieldWarning,
  PiChecks,
  PiTrashSimple,
} from 'react-icons/pi';
import {
  useNotifications,
  useMarkNotificationAsRead,
  useMarkAllNotificationsAsRead,
  useDeleteNotification,
  useDeleteAllNotifications,
} from '@/hooks/use-notifications';
import { Notification, NotificationType } from '@/types/notifications';
import { resolveNotificationUrl } from '@/utils/resolve-notification-url';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useConfirmationModal } from '@/hooks/use-confirmation-modal';
import { useTable, type FilterState } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';

const locales = { de, en: enUS };

// ============================================================================
// Helpers
// ============================================================================

function getNotificationIcon(type: NotificationType) {
  const iconClasses = 'h-5 w-5';

  switch (type) {
    case NotificationType.SUCCESS:
      return <PiCheck className={cn(iconClasses, 'text-green-600')} />;
    case NotificationType.ERROR:
      return <PiX className={cn(iconClasses, 'text-red-600')} />;
    case NotificationType.WARNING:
      return <PiWarningCircle className={cn(iconClasses, 'text-orange-600')} />;
    case NotificationType.DOCUMENT:
      return <PiFileText className={cn(iconClasses, 'text-blue-600')} />;
    case NotificationType.APPOINTMENT:
      return <PiCalendarCheck className={cn(iconClasses, 'text-purple-600')} />;
    case NotificationType.PAYMENT:
      return (
        <PiCurrencyDollar className={cn(iconClasses, 'text-emerald-600')} />
      );
    case NotificationType.STUDENT:
      return <PiStudent className={cn(iconClasses, 'text-cyan-600')} />;
    case NotificationType.INSTRUCTOR:
      return (
        <PiChalkboardTeacher className={cn(iconClasses, 'text-indigo-600')} />
      );
    case NotificationType.COURSE:
      return <PiBookOpen className={cn(iconClasses, 'text-violet-600')} />;
    case NotificationType.EXAM:
      return <PiNotePencil className={cn(iconClasses, 'text-amber-600')} />;
    case NotificationType.INFO:
      return <PiInfo className={cn(iconClasses, 'text-blue-500')} />;
    case NotificationType.SECURITY_ALERT:
      return <PiShieldWarning className={cn(iconClasses, 'text-red-700')} />;
    case NotificationType.SYSTEM:
    default:
      return <PiGear className={cn(iconClasses, 'text-gray-600')} />;
  }
}

function getNotificationIconBg(type: NotificationType): string {
  switch (type) {
    case NotificationType.SUCCESS:
      return 'bg-green-100';
    case NotificationType.ERROR:
      return 'bg-red-100';
    case NotificationType.WARNING:
      return 'bg-orange-100';
    case NotificationType.DOCUMENT:
      return 'bg-blue-100';
    case NotificationType.APPOINTMENT:
      return 'bg-purple-100';
    case NotificationType.PAYMENT:
      return 'bg-emerald-100';
    case NotificationType.STUDENT:
      return 'bg-cyan-100';
    case NotificationType.INSTRUCTOR:
      return 'bg-indigo-100';
    case NotificationType.COURSE:
      return 'bg-violet-100';
    case NotificationType.EXAM:
      return 'bg-amber-100';
    case NotificationType.INFO:
      return 'bg-blue-100';
    case NotificationType.SECURITY_ALERT:
      return 'bg-red-100';
    case NotificationType.SYSTEM:
    default:
      return 'bg-gray-100';
  }
}

function getTypeBadgeColor(
  type: NotificationType
): 'primary' | 'secondary' | 'danger' | 'warning' | 'info' | 'success' {
  switch (type) {
    case NotificationType.SUCCESS:
      return 'success';
    case NotificationType.ERROR:
    case NotificationType.SECURITY_ALERT:
      return 'danger';
    case NotificationType.WARNING:
      return 'warning';
    case NotificationType.DOCUMENT:
    case NotificationType.INFO:
      return 'info';
    case NotificationType.PAYMENT:
      return 'success';
    case NotificationType.APPOINTMENT:
    case NotificationType.COURSE:
    case NotificationType.EXAM:
      return 'primary';
    case NotificationType.STUDENT:
    case NotificationType.INSTRUCTOR:
      return 'secondary';
    case NotificationType.SYSTEM:
    default:
      return 'secondary';
  }
}

function resolveNotificationText(
  text: string,
  metadata: Record<string, any> | undefined,
  t: any
): string {
  if (/^[a-z]+\.[a-z_]+$/i.test(text)) {
    const translated = t(text, metadata ?? {});
    if (translated !== text) return translated;
  }
  return text;
}

function getTypeLabel(type: NotificationType, t: any): string {
  const typeMap: Record<string, string> = {
    [NotificationType.SYSTEM]: t('notificationSystem.types.system'),
    [NotificationType.DOCUMENT]: t('notificationSystem.types.document'),
    [NotificationType.APPOINTMENT]: t('notificationSystem.types.appointment'),
    [NotificationType.PAYMENT]: t('notificationSystem.types.payment'),
    [NotificationType.STUDENT]: t('notificationSystem.types.student'),
    [NotificationType.INSTRUCTOR]: t('notificationSystem.types.instructor'),
    [NotificationType.COURSE]: t('notificationSystem.types.course'),
    [NotificationType.EXAM]: t('notificationSystem.types.exam'),
    [NotificationType.WARNING]: t('notificationSystem.types.warning'),
    [NotificationType.SUCCESS]: t('notificationSystem.types.success'),
    [NotificationType.ERROR]: t('notificationSystem.types.error'),
    [NotificationType.INFO]: t('notificationSystem.types.info'),
    [NotificationType.SECURITY_ALERT]: t(
      'notificationSystem.types.securityAlert'
    ),
  };
  return typeMap[type] || type;
}

// ============================================================================
// Column Definitions
// ============================================================================

type ColumnsProps = {
  t: any;
  dateFnsLocale: Locale;
  onNotificationClick: (notification: Notification) => void;
  onMarkAsRead: (notification: Notification) => void;
  onDelete: (e: React.MouseEvent, id: string) => void;
};

function getColumns({
  t,
  dateFnsLocale,
  onNotificationClick,
  onMarkAsRead,
  onDelete,
}: ColumnsProps) {
  return [
    {
      title: (
        <HeaderCell title={t('notificationSystem.columns.notification')} />
      ),
      dataIndex: 'title',
      key: 'notification',
      width: 450,
      render: (_: string, row: Notification) => {
        const isClickable = !!resolveNotificationUrl(row);
        return (
          <div
            className={cn(
              'flex items-center gap-3',
              isClickable && 'cursor-pointer'
            )}
            onClick={() => onNotificationClick(row)}
          >
            <div
              className={cn(
                'flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg',
                getNotificationIconBg(row.type)
              )}
            >
              {getNotificationIcon(row.type)}
            </div>
            <div className="min-w-0">
              <Text
                className={cn(
                  'text-sm text-gray-900',
                  !row.is_read ? 'font-semibold' : 'font-medium'
                )}
              >
                {resolveNotificationText(row.title, row.metadata, t)}
              </Text>
              <Text className="line-clamp-1 text-xs text-gray-500">
                {resolveNotificationText(row.message, row.metadata, t)}
              </Text>
            </div>
          </div>
        );
      },
    },
    {
      title: <HeaderCell title={t('notificationSystem.columns.type')} />,
      dataIndex: 'type',
      key: 'type',
      width: 140,
      render: (value: NotificationType) => (
        <Badge
          size="sm"
          variant="flat"
          color={getTypeBadgeColor(value)}
          className="text-xs"
        >
          {getTypeLabel(value, t)}
        </Badge>
      ),
    },
    {
      title: <HeaderCell title={t('notificationSystem.columns.time')} />,
      dataIndex: 'created_at',
      key: 'time',
      width: 160,
      render: (value: string) => (
        <Text className="text-sm text-gray-500">
          {value && isValid(parseISO(value))
            ? formatDistanceToNow(parseISO(value), {
                addSuffix: true,
                locale: dateFnsLocale,
              })
            : '-'}
        </Text>
      ),
    },
    {
      title: <HeaderCell title={t('notificationSystem.columns.status')} />,
      dataIndex: 'is_read',
      key: 'status',
      width: 120,
      render: (value: boolean) => (
        <Badge
          size="sm"
          variant="flat"
          color={value ? 'secondary' : 'primary'}
          className="text-xs"
        >
          {value
            ? t('notificationSystem.read')
            : t('notificationSystem.unread')}
        </Badge>
      ),
    },
    {
      title: <HeaderCell title={t('notificationSystem.columns.actions')} />,
      dataIndex: 'action',
      key: 'action',
      width: 100,
      render: (_: unknown, row: Notification) => (
        <div
          className="flex items-center gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          {!row.is_read && (
            <Tooltip content={t('markAsRead')}>
              <ActionIcon
                size="sm"
                variant="outline"
                onClick={() => onMarkAsRead(row)}
              >
                <PiCheck className="h-4 w-4" />
              </ActionIcon>
            </Tooltip>
          )}
          <Tooltip content={t('actions.delete')}>
            <ActionIcon
              size="sm"
              variant="outline"
              color="danger"
              onClick={(e) => onDelete(e, row.id)}
            >
              <PiTrash className="h-4 w-4" />
            </ActionIcon>
          </Tooltip>
        </div>
      ),
    },
  ];
}

// ============================================================================
// Type filter options
// ============================================================================

function getTypeOptions(t: any) {
  return [
    { value: 'ALL', name: t('notificationSystem.allTypes') },
    {
      value: NotificationType.SYSTEM,
      name: t('notificationSystem.types.system'),
    },
    {
      value: NotificationType.DOCUMENT,
      name: t('notificationSystem.types.document'),
    },
    {
      value: NotificationType.APPOINTMENT,
      name: t('notificationSystem.types.appointment'),
    },
    {
      value: NotificationType.PAYMENT,
      name: t('notificationSystem.types.payment'),
    },
    {
      value: NotificationType.STUDENT,
      name: t('notificationSystem.types.student'),
    },
    {
      value: NotificationType.INSTRUCTOR,
      name: t('notificationSystem.types.instructor'),
    },
    {
      value: NotificationType.COURSE,
      name: t('notificationSystem.types.course'),
    },
    { value: NotificationType.EXAM, name: t('notificationSystem.types.exam') },
    { value: NotificationType.INFO, name: t('notificationSystem.types.info') },
    {
      value: NotificationType.WARNING,
      name: t('notificationSystem.types.warning'),
    },
    {
      value: NotificationType.SUCCESS,
      name: t('notificationSystem.types.success'),
    },
    {
      value: NotificationType.ERROR,
      name: t('notificationSystem.types.error'),
    },
    {
      value: NotificationType.SECURITY_ALERT,
      name: t('notificationSystem.types.securityAlert'),
    },
  ];
}

// ============================================================================
// Client-side filter function for useTable
// ============================================================================

const initialFilterState: FilterState = {
  readStatus: { type: 'string', value: 'all' },
  type: { type: 'string', value: '' },
};

function applyNotificationFilters(
  data: Notification[],
  filters: FilterState,
  searchTerm: string
): Notification[] {
  let filtered = [...data];

  // Read status filter (all / unread / read)
  const readStatus = filters.readStatus?.value;
  if (readStatus === 'unread') {
    filtered = filtered.filter((n) => !n.is_read);
  } else if (readStatus === 'read') {
    filtered = filtered.filter((n) => n.is_read);
  }

  // Type filter
  const typeValue = filters.type?.value;
  if (typeValue && typeValue !== 'ALL') {
    filtered = filtered.filter((n) => n.type === typeValue);
  }

  // Search term
  if (searchTerm.trim()) {
    const term = searchTerm.toLowerCase();
    filtered = filtered.filter(
      (n) =>
        n.title.toLowerCase().includes(term) ||
        n.message.toLowerCase().includes(term)
    );
  }

  return filtered;
}

// ============================================================================
// Main Component
// ============================================================================

type FilterTab = 'all' | 'unread' | 'read';

export default function NotificationsPageView() {
  const { t } = useCommonTranslation();
  const locale = useLocale() as 'de' | 'en';
  const dateFnsLocale = locales[locale] || de;
  const router = useRouter();

  const [pageSize, setPageSize] = useState(10);

  // Fetch ALL notifications in one request — frontend handles pagination
  const { data, isLoading: isFetching } = useNotifications({
    page: 1,
    pageSize: 1000,
  });
  const allNotifications = useMemo(
    () => data?.data?.notifications ?? [],
    [data]
  );

  // useTable handles client-side pagination, search, sorting, and filtering
  const {
    isLoading: tableLoading,
    tableData,
    currentPage,
    totalItems,
    handlePaginate,
    searchTerm,
    handleSearch,
    filters,
    updateFilter,
    isFiltered,
  } = useTable<Notification>(
    allNotifications,
    pageSize,
    applyNotificationFilters,
    initialFilterState
  );

  // Derive active tab from the filter state
  const activeTab = (filters.readStatus?.value || 'all') as FilterTab;

  const markAsReadMutation = useMarkNotificationAsRead();
  const markAllAsReadMutation = useMarkAllNotificationsAsRead();
  const deleteNotificationMutation = useDeleteNotification();
  const deleteAllNotificationsMutation = useDeleteAllNotifications();
  const confirmAction = useConfirmationModal();

  const handleMarkAsRead = useCallback(
    async (notification: Notification) => {
      if (!notification.is_read) {
        await markAsReadMutation.mutateAsync(notification.id);
      }
    },
    [markAsReadMutation]
  );

  const handleMarkAllAsRead = useCallback(async () => {
    await markAllAsReadMutation.mutateAsync();
  }, [markAllAsReadMutation]);

  const handleDeleteNotification = useCallback(
    async (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      await deleteNotificationMutation.mutateAsync(id);
    },
    [deleteNotificationMutation]
  );

  const handleDeleteAll = useCallback(() => {
    confirmAction({
      title: t('notificationSystem.deleteAllConfirmTitle'),
      description: t('notificationSystem.deleteAllConfirmDescription'),
      confirmColor: 'danger',
      onConfirm: async () => {
        await deleteAllNotificationsMutation.mutateAsync();
      },
    });
  }, [deleteAllNotificationsMutation, confirmAction, t]);

  const handleNotificationClick = useCallback(
    (notification: Notification) => {
      const url = resolveNotificationUrl(notification);
      if (url) {
        if (!notification.is_read) {
          markAsReadMutation.mutate(notification.id);
        }
        router.push(url);
      }
    },
    [markAsReadMutation, router]
  );

  const handleTabChange = (tab: FilterTab) => {
    updateFilter('readStatus', tab, 'string');
  };

  const handleTypeChange = useCallback(
    (value: string | string[] | number | number[] | null) => {
      const selected = typeof value === 'string' ? value : '';
      updateFilter('type', selected === 'ALL' ? '' : selected, 'string');
    },
    [updateFilter]
  );

  const hasUnread = allNotifications.some((n) => !n.is_read);
  const typeOptions = useMemo(() => getTypeOptions(t), [t]);

  // Derive type filter value for the dropdown
  const typeFilterValue = (filters.type?.value as string) || 'ALL';

  // Columns
  const columns = useMemo(
    () =>
      getColumns({
        t,
        dateFnsLocale,
        onNotificationClick: handleNotificationClick,
        onMarkAsRead: handleMarkAsRead,
        onDelete: handleDeleteNotification,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      t,
      dateFnsLocale,
      handleNotificationClick,
      handleMarkAsRead,
      handleDeleteNotification,
    ]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(
    columns,
    'notifications-table'
  );

  const pageHeader = {
    title: t('notifications.label'),
    breadcrumb: [
      { href: routes.home, name: t('pageHeaders.apps') },
      { href: routes.notifications, name: t('notifications.label') },
    ],
  };

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <Button
            color="primary"
            size="sm"
            onClick={handleMarkAllAsRead}
            disabled={!hasUnread || markAllAsReadMutation.isPending}
          >
            <PiChecks className="me-1.5 h-4 w-4" />
            {t('markAllAsRead')}
          </Button>
          <Button
            variant="outline"
            size="sm"
            color="danger"
            onClick={handleDeleteAll}
            disabled={
              allNotifications.length === 0 ||
              deleteAllNotificationsMutation.isPending
            }
          >
            <PiTrashSimple className="me-1.5 h-4 w-4" />
            {t('notificationSystem.deleteAll')}
          </Button>
        </div>
      </PageHeader>

      {/* Subtitle */}
      <Text className="-mt-4 mb-6 text-sm text-gray-500">
        {t('notificationSystem.pageSubtitle')}
      </Text>

      {/* Filter tabs */}
      <div className="mb-5 flex items-center gap-1 border-b border-gray-200">
        {(['all', 'unread', 'read'] as FilterTab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => handleTabChange(tab)}
            className={cn(
              'border-b-2 px-4 py-2.5 text-sm font-medium transition-colors',
              activeTab === tab
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
            )}
          >
            {tab === 'all' && t('notificationSystem.filterAll')}
            {tab === 'unread' && t('notificationSystem.filterUnread')}
            {tab === 'read' && t('notificationSystem.filterRead')}
          </button>
        ))}
      </div>

      {/* Table with built-in search and type filter via filterElement */}
      <ControlledTable
        variant="modern"
        data={tableData}
        isLoading={isFetching || tableLoading}
        showLoadingText={true}
        columns={visibleColumns as any}
        scroll={{ x: 900 }}
        paginatorOptions={{
          pageSize,
          setPageSize,
          total: totalItems,
          current: currentPage,
          onChange: handlePaginate,
        }}
        filterOptions={{
          searchTerm,
          onSearchClear: () => handleSearch(''),
          onSearchChange: (e) => handleSearch(e.target.value),
          hasSearched: isFiltered,
          columns,
          checkedColumns,
          setCheckedColumns,
        }}
        filterElement={
          <SelectDropdown
            name="typeFilter"
            options={typeOptions}
            value={typeFilterValue}
            onChange={handleTypeChange}
            returnType="string"
            placeholder={t('notificationSystem.allTypes')}
            variant="bordered"
            className="w-44"
          />
        }
        className="overflow-hidden rounded-md border border-gray-200"
      />
    </>
  );
}
