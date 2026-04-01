'use client';

import { useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button } from 'rizzui';
import { PiPlusBold } from 'react-icons/pi';
import { EmptyState } from '@/components/ui/empty-state';
import PencilIcon from '@/components/icons/pencil';
import AvatarCard from '@/components/ui/avatar-card';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import DeletePopover from '@/app/shared/delete-popover';
import {
  websiteApi,
  TWebsiteTeamMember,
} from '@/data/api/helper/fahrschule/website';
import ControlledTable from '@/components/controlled-table';
import { HeaderCell } from '@/components/ui/table';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useTranslations } from 'next-intl';
import SelectDropdown from '@/components/ui/select-dropdown';
import { useColumn } from '@/hooks/use-column';
import { useTable, type FilterState } from '@/hooks/use-table';
import TeamMemberForm from './team-member-form';

const QUERY_KEY = ['website-team-members'];
const PAGE_SIZE = 20;

export default function WebsiteTeamMembersView() {
  const t = useTranslations('website');
  const queryClient = useQueryClient();
  const { openModal, closeModal } = useStackedModal();

  const pageHeader = {
    title: t('teamMembers.title'),
    breadcrumb: [
      { name: t('common.breadcrumb.website'), href: routes.website.index },
      { name: t('teamMembers.breadcrumb') },
    ],
  };

  // Fetch all team members once
  const { data: allMembers, isLoading: isFetching } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const response = await websiteApi.getTeamMembers();
      return (response.data.data || []) as TWebsiteTeamMember[];
    },
  });

  const members = useMemo(() => allMembers ?? [], [allMembers]);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => websiteApi.deleteTeamMember(id),
    onSuccess: (response) => {
      toast.success(
        response.data.message || t('teamMembers.toast.deleted')
      );
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || t('common.toast.deleteError')
      );
    },
  });

  // Client-side filtering
  const applyFilters = useCallback(
    (data: TWebsiteTeamMember[], filters: FilterState, searchTerm: string) => {
      let filtered = [...data];

      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filtered = filtered.filter(
          (m) =>
            m.name.toLowerCase().includes(term) ||
            m.role.toLowerCase().includes(term)
        );
      }

      if (filters.section?.value) {
        filtered = filtered.filter(
          (m) => m.section === filters.section?.value
        );
      }

      return filtered;
    },
    []
  );

  const initialFilterState: FilterState = {
    section: { type: 'string', value: '' },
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
  } = useTable(members, PAGE_SIZE, applyFilters, initialFilterState);

  const handleCreate = useCallback(() => {
    openModal(
      <TeamMemberForm
        onClose={closeModal}
        onSuccess={() => {
          closeModal();
          queryClient.invalidateQueries({ queryKey: QUERY_KEY });
        }}
      />,
      { size: 'lg' }
    );
  }, [openModal, closeModal, queryClient]);

  const handleEdit = useCallback(
    (item: TWebsiteTeamMember) => {
      openModal(
        <TeamMemberForm
          teamMember={item}
          onClose={closeModal}
          onSuccess={() => {
            closeModal();
            queryClient.invalidateQueries({ queryKey: QUERY_KEY });
          }}
        />,
        { size: 'lg' }
      );
    },
    [openModal, closeModal, queryClient]
  );

  const columns = useMemo(
    (): any[] => [
      {
        title: <HeaderCell title={t('teamMembers.fields.name')} />,
        dataIndex: 'name',
        key: 'name',
        width: 300,
        render: (_: string, row: TWebsiteTeamMember) => (
          <AvatarCard
            src={row.image?.url ?? ''}
            name={row.name}
            description={row.email || undefined}
          />
        ),
      },
      {
        title: <HeaderCell title={t('teamMembers.fields.role')} />,
        dataIndex: 'role',
        key: 'role',
        width: 200,
      },
      {
        title: <HeaderCell title={t('teamMembers.fields.section')} />,
        dataIndex: 'section',
        key: 'section',
        width: 150,
        render: (section: string) => (
          <span>
            {t(`teamMembers.sections.${section}` as any) || section}
          </span>
        ),
      },
      {
        title: <HeaderCell title={t('teamMembers.fields.phone')} />,
        dataIndex: 'phone',
        key: 'phone',
        width: 180,
        hidden: true,
        render: (phone: string | null) =>
          phone || <span className="text-gray-400">--</span>,
      },
      {
        title: <HeaderCell title={t('teamMembers.fields.sortOrder')} />,
        dataIndex: 'sort_order',
        key: 'sort_order',
        width: 100,
        hidden: true,
      },
      {
        title: <HeaderCell title={t('teamMembers.fields.active')} />,
        dataIndex: 'is_active',
        key: 'is_active',
        width: 100,
        render: (active: boolean) => (
          <span className={active ? 'text-green-600' : 'text-gray-400'}>
            {active ? t('common.boolean.yes') : t('common.boolean.no')}
          </span>
        ),
      },
      {
        title: <></>,
        dataIndex: 'id',
        key: 'actions',
        width: 100,
        render: (_: string, row: TWebsiteTeamMember) => (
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
                onClick={() => handleEdit(row)}
              >
                <PencilIcon className="h-4 w-4" />
              </ActionIcon>
            </Tooltip>
            <DeletePopover
              title={t('teamMembers.confirmDelete')}
              description={t('teamMembers.confirmDelete')}
              onClick={() => deleteMutation.mutate(row.id)}
            />
          </div>
        ),
      },
    ],
    [handleEdit, deleteMutation, t]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(
    columns,
    'website-team-members'
  );

  const columnMinWidth = visibleColumns.reduce(
    (acc: number, col: any) => acc + (col.width || 0),
    0
  );

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <Button color="primary" onClick={handleCreate}>
          <PiPlusBold className="me-1.5 h-4 w-4" />
          {t('teamMembers.create')}
        </Button>
      </PageHeader>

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
              name="section-filter"
              returnType="string"
              placeholder={t('teamMembers.filter.section')}
              options={[
                { name: t('teamMembers.filter.allSections'), value: '' },
                { name: 'CEO', value: 'ceo' },
                { name: t('teamMembers.sections.director'), value: 'director' },
                { name: t('teamMembers.sections.admin'), value: 'admin' },
              ]}
              value={filters.section?.value ?? ''}
              onChange={(val) =>
                updateFilter('section', val as string, 'string')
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
                {t('teamMembers.filter.reset')}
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
        tableFooter={
          !isFetching && members.length === 0 ? (
            <EmptyState
              title={t('teamMembers.emptyState.title')}
              description={t('teamMembers.emptyState.description')}
            />
          ) : undefined
        }
      />
    </>
  );
}
