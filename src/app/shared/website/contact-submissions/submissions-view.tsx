'use client';

import { useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from 'rizzui';
import { PiX } from 'react-icons/pi';
import EyeIcon from '@/components/icons/eye';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import {
  websiteApi,
  TContactFormSubmission,
} from '@/data/api/helper/fahrschule/website';
import ControlledTable from '@/components/controlled-table';
import { HeaderCell } from '@/components/ui/table';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { useTranslations } from 'next-intl';
import SelectDropdown from '@/components/ui/select-dropdown';
import { useColumn } from '@/hooks/use-column';
import { useTable, type FilterState } from '@/hooks/use-table';

const QUERY_KEY = ['website-contact-submissions'];
const PAGE_SIZE = 20;

export default function ContactSubmissionsView() {
  const t = useTranslations('website');
  const queryClient = useQueryClient();
  const { openModal, closeModal } = useStackedModal();

  const pageHeader = {
    title: t('contactSubmissions.title'),
    breadcrumb: [
      { name: t('common.breadcrumb.website'), href: routes.website.index },
      { name: t('contactSubmissions.breadcrumb') },
    ],
  };

  // Fetch all submissions once
  const { data: allSubmissions, isLoading: isFetching } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const response = await websiteApi.getContactSubmissions({
        pageSize: 10000,
      });
      return response.data.data.submissions ?? [];
    },
  });

  const submissions = useMemo(() => allSubmissions ?? [], [allSubmissions]);

  const markReadMutation = useMutation({
    mutationFn: (id: string) => websiteApi.markSubmissionRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });

  // Client-side filtering
  const applyFilters = useCallback(
    (
      data: TContactFormSubmission[],
      filters: FilterState,
      searchTerm: string
    ) => {
      let filtered = [...data];

      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filtered = filtered.filter(
          (s) =>
            s.name.toLowerCase().includes(term) ||
            s.email.toLowerCase().includes(term) ||
            s.subject?.toLowerCase().includes(term) ||
            s.message.toLowerCase().includes(term)
        );
      }

      if (filters.is_read?.value === 'true') {
        filtered = filtered.filter((s) => s.is_read);
      } else if (filters.is_read?.value === 'false') {
        filtered = filtered.filter((s) => !s.is_read);
      }

      return filtered;
    },
    []
  );

  const initialFilterState: FilterState = {
    is_read: { type: 'string', value: '' },
  };

  const {
    isLoading: isTableLoading,
    isFiltered,
    tableData,
    currentPage,
    totalItems,
    handlePaginate,
    filters,
    updateFilter,
    searchTerm,
    handleSearch,
    handleReset,
  } = useTable(submissions, PAGE_SIZE, applyFilters, initialFilterState);

  // Detail modal
  const handleView = useCallback(
    (submission: TContactFormSubmission) => {
      if (!submission.is_read) {
        markReadMutation.mutate(submission.id);
      }

      const formattedDate = format(
        new Date(submission.created_at),
        'dd.MM.yyyy HH:mm',
        { locale: de }
      );

      openModal(
        <div className="relative">
          <button
            onClick={closeModal}
            className="absolute right-4 top-4 z-10 rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <PiX className="h-5 w-5" />
          </button>

          <h3 className="mb-1 pr-10 text-lg font-semibold">
            {submission.subject ||
              t('contactSubmissions.detail.defaultSubject')}
          </h3>
          <p className="mb-4 text-sm text-gray-500">
            {t('contactSubmissions.detail.from', {
              name: submission.name,
              email: submission.email,
              date: formattedDate,
            })}
          </p>
          <div className="space-y-3 text-sm">
            {submission.phone && (
              <div>
                <span className="font-medium">
                  {t('contactSubmissions.detail.phone')}
                </span>{' '}
                {submission.phone}
              </div>
            )}
            <div>
              <span className="font-medium">
                {t('contactSubmissions.detail.message')}
              </span>
              <p className="mt-1 whitespace-pre-wrap rounded-md bg-gray-100 p-3">
                {submission.message}
              </p>
            </div>
          </div>
        </div>,
        { size: 'md' }
      );
    },
    [openModal, closeModal, markReadMutation, t]
  );

  // Columns with HeaderCell
  const columns = useMemo(
    (): any[] => [
      {
        title: <></>,
        dataIndex: 'is_read',
        key: 'is_read',
        width: 40,
        render: (isRead: boolean) =>
          !isRead ? (
            <div className="h-2.5 w-2.5 rounded-full bg-blue-500" />
          ) : null,
      },
      {
        title: <HeaderCell title={t('contactSubmissions.columns.name')} />,
        dataIndex: 'name',
        key: 'name',
        width: 200,
        render: (name: string, row: TContactFormSubmission) => (
          <span
            className={`whitespace-nowrap ${
              !row.is_read ? 'font-semibold' : ''
            }`}
          >
            {name}
          </span>
        ),
      },
      {
        title: <HeaderCell title={t('contactSubmissions.columns.email')} />,
        dataIndex: 'email',
        key: 'email',
        width: 250,
        render: (email: string) => (
          <span className="block max-w-[230px] truncate">{email}</span>
        ),
      },
      {
        title: <HeaderCell title={t('contactSubmissions.columns.subject')} />,
        dataIndex: 'subject',
        key: 'subject',
        width: 220,
        render: (subject: string) => (
          <span className="block max-w-[200px] truncate">
            {subject || '\u2014'}
          </span>
        ),
      },
      {
        title: <HeaderCell title={t('contactSubmissions.columns.message')} />,
        dataIndex: 'message',
        key: 'message',
        width: 300,
        render: (text: string) => (
          <span className="block max-w-[280px] truncate">{text}</span>
        ),
      },
      {
        title: <HeaderCell title={t('contactSubmissions.columns.date')} />,
        dataIndex: 'created_at',
        key: 'created_at',
        width: 170,
        render: (date: string) => (
          <span className="whitespace-nowrap">
            {format(new Date(date), 'dd.MM.yyyy HH:mm', { locale: de })}
          </span>
        ),
      },
      {
        title: <></>,
        dataIndex: 'id',
        key: 'actions',
        width: 80,
        render: (_: string, row: TContactFormSubmission) => (
          <div className="flex items-center justify-end gap-3 pe-4">
            <Tooltip
              size="sm"
              content={() => t('common.actions.edit')}
              placement="top"
              color="invert"
            >
              <ActionIcon
                tag="span"
                size="sm"
                variant="outline"
                className="hover:text-gray-700"
                onClick={() => handleView(row)}
              >
                <EyeIcon className="h-4 w-4" />
              </ActionIcon>
            </Tooltip>
          </div>
        ),
      },
    ],
    [handleView, t]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(
    columns,
    'website-contact-submissions'
  );

  const columnMinWidth = visibleColumns.reduce(
    (acc: number, col: any) => acc + (col.width || 0),
    0
  );

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />

      <ControlledTable
        scroll={{ x: columnMinWidth }}
        variant="modern"
        data={tableData}
        columns={visibleColumns}
        isLoading={isFetching || isTableLoading}
        className="mt-4"
        showLoadingText={true}
        filterOptions={{
          searchTerm,
          onSearchClear: () => handleSearch(''),
          onSearchChange: (event) => handleSearch(event.target.value),
          hasSearched: isFiltered,
          columns,
          checkedColumns,
          setCheckedColumns,
          hideIndex: 1,
        }}
        filterElement={
          <div className="flex w-full flex-col gap-5">
            <SelectDropdown
              name="read-filter"
              returnType="string"
              placeholder={t('contactSubmissions.filter.readStatus')}
              options={[
                { name: t('contactSubmissions.filter.all'), value: '' },
                {
                  name: t('contactSubmissions.filter.unread'),
                  value: 'false',
                },
                { name: t('contactSubmissions.filter.read'), value: 'true' },
              ]}
              value={filters.is_read?.value ?? ''}
              onChange={(val) =>
                updateFilter('is_read', val as string, 'string')
              }
              className="w-full"
            />
            {isFiltered && (
              <Button
                size="sm"
                variant="flat"
                className="w-full"
                onClick={handleReset}
              >
                {t('contactSubmissions.filter.reset')}
              </Button>
            )}
          </div>
        }
        paginatorOptions={{
          pageSize: PAGE_SIZE,
          total: totalItems,
          current: currentPage,
          onChange: (page: number) => handlePaginate(page),
        }}
      />
    </>
  );
}
