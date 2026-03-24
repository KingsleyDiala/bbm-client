'use client';

import { useCallback, useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button, Badge } from 'rizzui';
import { PiEyeBold, PiEnvelopeOpenBold } from 'react-icons/pi';
import { websiteApi, TContactFormSubmission } from '@/data/api/helper/fahrschule/website';
import ControlledTable from '@/components/controlled-table';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

const QUERY_KEY = ['website-contact-submissions'];

const pageHeader = {
  title: 'Kontaktanfragen',
  breadcrumb: [
    { name: 'Website', href: routes.website.index },
    { name: 'Kontaktanfragen' },
  ],
};

export default function ContactSubmissionsView() {
  const queryClient = useQueryClient();
  const { openModal, closeModal } = useStackedModal();
  const [readFilter, setReadFilter] = useState<string>('');
  const [page, setPage] = useState(1);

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

    openModal(
      <div className="px-5 pb-8 pt-5">
        <h3 className="mb-1 text-lg font-semibold">{submission.subject || 'Kontaktanfrage'}</h3>
        <p className="mb-4 text-sm text-gray-500">
          Von {submission.name} ({submission.email}) am{' '}
          {format(new Date(submission.created_at), 'dd.MM.yyyy HH:mm', { locale: de })}
        </p>
        <div className="space-y-3 text-sm">
          {submission.phone && (
            <div>
              <span className="font-medium">Telefon:</span> {submission.phone}
            </div>
          )}
          <div>
            <span className="font-medium">Nachricht:</span>
            <p className="mt-1 whitespace-pre-wrap rounded-md bg-gray-100 p-3">
              {submission.message}
            </p>
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <Button variant="outline" onClick={closeModal}>Schließen</Button>
        </div>
      </div>,
      { size: 'md' }
    );
  }, [openModal, closeModal, markReadMutation]);

  const columns = useMemo(() => [
    {
      title: '',
      dataIndex: 'is_read',
      key: 'is_read',
      width: 40,
      render: (isRead: boolean) => (
        !isRead ? <div className="h-2.5 w-2.5 rounded-full bg-blue-500" /> : null
      ),
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: 180,
      render: (name: string, row: TContactFormSubmission) => (
        <span className={!row.is_read ? 'font-semibold' : ''}>{name}</span>
      ),
    },
    {
      title: 'Betreff',
      dataIndex: 'subject',
      key: 'subject',
      width: 200,
      render: (subject: string) => subject || '—',
    },
    {
      title: 'Nachricht',
      dataIndex: 'message',
      key: 'message',
      width: 300,
      render: (text: string) => <span className="line-clamp-1">{text}</span>,
    },
    {
      title: 'Datum',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 150,
      render: (date: string) => format(new Date(date), 'dd.MM.yyyy HH:mm', { locale: de }),
    },
    {
      title: '',
      dataIndex: 'id',
      key: 'actions',
      width: 80,
      render: (_: string, row: TContactFormSubmission) => (
        <Button variant="outline" size="sm" onClick={() => handleView(row)}>
          <PiEyeBold className="h-4 w-4" />
        </Button>
      ),
    },
  ], [handleView]);

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <select
          value={readFilter}
          onChange={(e) => { setReadFilter(e.target.value); setPage(1); }}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">Alle</option>
          <option value="false">Ungelesen</option>
          <option value="true">Gelesen</option>
        </select>
      </PageHeader>

      <ControlledTable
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
