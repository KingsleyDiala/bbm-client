'use client';

import { useCallback, useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button, Badge } from 'rizzui';
import { PiEyeBold, PiCheckCircleBold, PiXCircleBold } from 'react-icons/pi';
import { websiteApi, TRegistrationLead } from '@/data/api/helper/fahrschule/website';
import ControlledTable from '@/components/controlled-table';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

const QUERY_KEY = ['website-leads'];

const pageHeader = {
  title: 'Registrierungsanfragen',
  breadcrumb: [
    { name: 'Website', href: routes.website.index },
    { name: 'Registrierungen' },
  ],
};

const STATUS_COLORS: Record<string, 'info' | 'success' | 'warning' | 'danger' | 'secondary'> = {
  NEW: 'info',
  UNDER_REVIEW: 'warning',
  APPROVED: 'success',
  PAYMENT_SENT: 'warning',
  PAYMENT_COMPLETED: 'success',
  ACCOUNT_CREATED: 'success',
  REJECTED: 'danger',
};

const STATUS_LABELS: Record<string, string> = {
  NEW: 'Neu',
  UNDER_REVIEW: 'In Prüfung',
  APPROVED: 'Genehmigt',
  PAYMENT_SENT: 'Zahlungslink gesendet',
  PAYMENT_COMPLETED: 'Bezahlt',
  ACCOUNT_CREATED: 'Konto erstellt',
  REJECTED: 'Abgelehnt',
};

export default function RegistrationLeadsView() {
  const queryClient = useQueryClient();
  const { openModal, closeModal } = useStackedModal();
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: [...QUERY_KEY, statusFilter, page],
    queryFn: async () => {
      const params: Record<string, string | number> = { page, pageSize: 20 };
      if (statusFilter) params.status = statusFilter;
      const response = await websiteApi.getLeads(params);
      return response.data.data;
    },
  });

  const reviewMutation = useMutation({
    mutationFn: ({ id, status, rejection_reason }: { id: string; status: 'APPROVED' | 'REJECTED'; rejection_reason?: string }) =>
      websiteApi.reviewLead(id, { status, rejection_reason }),
    onSuccess: (response) => {
      toast.success(response.data.message || 'Status aktualisiert');
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Fehler');
    },
  });

  const handleViewDetail = useCallback((lead: TRegistrationLead) => {
    openModal(
      <div className="px-5 pb-8 pt-5">
        <h3 className="mb-4 text-lg font-semibold">
          {lead.first_name} {lead.last_name}
        </h3>
        <div className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-2">
            <span className="text-gray-500">E-Mail:</span>
            <span>{lead.email}</span>
            <span className="text-gray-500">Telefon:</span>
            <span>{lead.phone}</span>
            <span className="text-gray-500">Status:</span>
            <Badge variant="flat" color={STATUS_COLORS[lead.status]}>{STATUS_LABELS[lead.status]}</Badge>
            {lead.address && (
              <>
                <span className="text-gray-500">Adresse:</span>
                <span>{lead.address}, {lead.postcode} {lead.city}</span>
              </>
            )}
            {lead.message && (
              <>
                <span className="text-gray-500">Nachricht:</span>
                <span>{lead.message}</span>
              </>
            )}
            {lead.rejection_reason && (
              <>
                <span className="text-gray-500">Ablehnungsgrund:</span>
                <span className="text-red-600">{lead.rejection_reason}</span>
              </>
            )}
          </div>

          {lead.status === 'NEW' && (
            <div className="mt-4 flex gap-3 border-t pt-4">
              <Button
                size="sm"
                onClick={() => {
                  reviewMutation.mutate({ id: lead.id, status: 'APPROVED' });
                  closeModal();
                }}
              >
                <PiCheckCircleBold className="me-1 h-4 w-4" />
                Genehmigen
              </Button>
              <Button
                size="sm"
                variant="outline"
                color="danger"
                onClick={() => {
                  const reason = prompt('Ablehnungsgrund:');
                  if (reason) {
                    reviewMutation.mutate({ id: lead.id, status: 'REJECTED', rejection_reason: reason });
                    closeModal();
                  }
                }}
              >
                <PiXCircleBold className="me-1 h-4 w-4" />
                Ablehnen
              </Button>
            </div>
          )}
        </div>
      </div>,
      { size: 'md' }
    );
  }, [openModal, closeModal, reviewMutation]);

  const columns = useMemo(() => [
    {
      title: 'Name',
      dataIndex: 'first_name',
      key: 'name',
      width: 180,
      render: (_: string, row: TRegistrationLead) => `${row.first_name} ${row.last_name}`,
    },
    {
      title: 'E-Mail',
      dataIndex: 'email',
      key: 'email',
      width: 220,
    },
    {
      title: 'Telefon',
      dataIndex: 'phone',
      key: 'phone',
      width: 150,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 160,
      render: (status: string) => (
        <Badge variant="flat" color={STATUS_COLORS[status] || 'secondary'}>
          {STATUS_LABELS[status] || status}
        </Badge>
      ),
    },
    {
      title: 'Erstellt',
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
      render: (_: string, row: TRegistrationLead) => (
        <Button variant="outline" size="sm" onClick={() => handleViewDetail(row)}>
          <PiEyeBold className="h-4 w-4" />
        </Button>
      ),
    },
  ], [handleViewDetail]);

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">Alle Status</option>
          {Object.entries(STATUS_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </PageHeader>

      <ControlledTable
        variant="modern"
        data={data?.leads || []}
        columns={columns}
        isLoading={isLoading}
        className="mt-4"
        showLoadingText={true}
      />
    </>
  );
}
