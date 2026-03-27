'use client';

import { useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button } from 'rizzui';
import { PiPlusBold } from 'react-icons/pi';
import PencilIcon from '@/components/icons/pencil';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import DeletePopover from '@/app/shared/delete-popover';
import { websiteApi, TWebsiteTeamMember } from '@/data/api/helper/fahrschule/website';
import ControlledTable from '@/components/controlled-table';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useTranslations } from 'next-intl';
import TeamMemberForm from './team-member-form';

const QUERY_KEY = ['website-team-members'];

const SECTION_LABELS: Record<string, string> = {
  ceo: 'CEO',
  director: 'Director',
  admin: 'Admin',
};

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

  const { data, isLoading } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const response = await websiteApi.getTeamMembers();
      return response.data.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => websiteApi.deleteTeamMember(id),
    onSuccess: (response) => {
      toast.success(response.data.message || t('teamMembers.toast.deleted'));
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.toast.deleteError'));
    },
  });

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

  const handleEdit = useCallback((item: TWebsiteTeamMember) => {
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
  }, [openModal, closeModal, queryClient]);

  const columns = useMemo(() => [
    {
      title: t('teamMembers.fields.name'),
      dataIndex: 'name',
      key: 'name',
      width: 180,
    },
    {
      title: t('teamMembers.fields.role'),
      dataIndex: 'role',
      key: 'role',
      width: 180,
    },
    {
      title: t('teamMembers.fields.section'),
      dataIndex: 'section',
      key: 'section',
      width: 120,
      render: (section: string) => (
        <span>{t(`teamMembers.sections.${section}` as any) || SECTION_LABELS[section] || section}</span>
      ),
    },
    {
      title: t('teamMembers.fields.active'),
      dataIndex: 'is_active',
      key: 'is_active',
      width: 80,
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
          <Tooltip size="sm" content={() => t('common.actions.edit')} placement="top" color="invert">
            <ActionIcon tag="span" size="sm" variant="outline" className="hover:text-gray-700" onClick={() => handleEdit(row)}>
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
  ], [handleEdit, deleteMutation, t]);

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="flex items-center gap-3">
          <Button color="primary" onClick={handleCreate}>
            <PiPlusBold className="me-1.5 h-4 w-4" />
            {t('teamMembers.create')}
          </Button>
        </div>
      </PageHeader>

      <ControlledTable
        scroll={{ x: 700 }}
        variant="modern"
        data={data || []}
        columns={columns as any}
        isLoading={isLoading}
        className="mt-4"
        showLoadingText={true}
      />
    </>
  );
}
