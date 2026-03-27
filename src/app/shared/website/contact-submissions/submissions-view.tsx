'use client';

import { useCallback, useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from 'rizzui';
import EyeIcon from '@/components/icons/eye';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import { websiteApi, TContactFormSubmission } from '@/data/api/helper/fahrschule/website';
import ControlledTable from '@/components/controlled-table';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { useTranslations } from 'next-intl';
import SelectDropdown from '@/components/ui/select-dropdown';

const QUERY_KEY = ['website-contact-submissions'];

export default function ContactSubmissionsView() {
  const t = useTranslations('website');
  const queryClient = useQueryClient();
  const { openModal, closeModal } = useStackedModal();
  const [readFilter, setReadFilter] = useState<string>('');
  const [page, setPage] = useState(1);

  const pageHeader = {
    title: t('contactSubmissions.title'),
    breadcrumb: [
      { name: t('common.breadcrumb.website'), href: routes.website.index },
      { name: t('contactSubmissions.breadcrumb') },
    ],
  };

  const { data, isLoading } = useQuery({
    queryKey: [...QUERY_KEY, readFilter, page],
    queryFn: async () => {
      const params: Record<string, string | number> = { page, pageSize: 20 };
      if (readFilter) params.is_read = readFilter;
      const response = await websiteApi.getContactSubmissions(params);
      return response.data.data;
    },
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => websiteApi.markSubmissionRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });

  const handleView = useCallback((submission: TContactFormSubmission) => {
    // Mark as read when viewed
    if (!submission.is_read) {
      markReadMutation.mutate(submission.id);
    }

    const formattedDate = format(new Date(submission.created_at), 'dd.MM.yyyy HH:mm', { locale: de });

    openModal(
      <div className="px-5 pb-8 pt-5">
        <h3 className="mb-1 text-lg font-semibold">
          {submission.subject || t('contactSubmissions.detail.defaultSubject')}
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
              <span className="font-medium">{t('contactSubmissions.detail.phone')}</span> {submission.phone}
            </div>
          )}
          <div>
            <span className="font-medium">{t('contactSubmissions.detail.message')}</span>
            <p className="mt-1 whitespace-pre-wrap rounded-md bg-gray-100 p-3">
              {submission.message}
            </p>
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <Button variant="outline" onClick={closeModal}>
            {t('common.actions.close')}
          </Button>
        </div>
      </div>,
      { size: 'md' }
    );
  }, [openModal, closeModal, markReadMutation, t]);

  const columns = useMemo(() => [
    {
      title: <></>,
      dataIndex: 'is_read',
      key: 'is_read',
      width: 40,
      render: (isRead: boolean) => (
        !isRead ? <div className="h-2.5 w-2.5 rounded-full bg-blue-500" /> : null
      ),
    },
    {
      title: t('contactSubmissions.columns.name'),
      dataIndex: 'name',
      key: 'name',
      width: 180,
      render: (name: string, row: TContactFormSubmission) => (
        <span className={!row.is_read ? 'font-semibold' : ''}>{name}</span>
      ),
    },
    {
      title: t('contactSubmissions.columns.subject'),
      dataIndex: 'subject',
      key: 'subject',
      width: 200,
      render: (subject: string) => subject || '\u2014',
    },
    {
      title: t('contactSubmissions.columns.message'),
      dataIndex: 'message',
      key: 'message',
      width: 300,
      render: (text: string) => <span className="line-clamp-1">{text}</span>,
    },
    {
      title: t('contactSubmissions.columns.date'),
      dataIndex: 'created_at',
      key: 'created_at',
      width: 150,
      render: (date: string) => format(new Date(date), 'dd.MM.yyyy HH:mm', { locale: de }),
    },
    {
      title: <></>,
      dataIndex: 'id',
      key: 'actions',
      width: 80,
      render: (_: string, row: TContactFormSubmission) => (
        <div className="flex items-center justify-end gap-3 pe-4">
          <Tooltip size="sm" content={() => t('common.actions.edit')} placement="top" color="invert">
            <ActionIcon tag="span" size="sm" variant="outline" className="hover:text-gray-700" onClick={() => handleView(row)}>
              <EyeIcon className="h-4 w-4" />
            </ActionIcon>
          </Tooltip>
        </div>
      ),
    },
  ], [handleView, t]);

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <SelectDropdown
          name="read-filter"
          options={[
            { name: t('contactSubmissions.filter.all'), value: '' },
            { name: t('contactSubmissions.filter.unread'), value: 'false' },
            { name: t('contactSubmissions.filter.read'), value: 'true' },
          ]}
          value={readFilter}
          onChange={(val) => { setReadFilter(val as string); setPage(1); }}
          className="w-40"
        />
      </PageHeader>

      <ControlledTable
        scroll={{ x: 900 }}
        variant="modern"
        data={data?.submissions || []}
        columns={columns}
        isLoading={isLoading}
        className="mt-4"
        showLoadingText={true}
      />
    </>
  );
}
